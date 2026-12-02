"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import B from "@/lib/game/boxes.js";
import { BoxGlyph } from "../Box3D";
import BoxModel, { OPEN_GESTURE, tapsFor } from "../BoxModel";
import ItemArt from "../ItemArt";
import { Coin, Icon } from "../icons";
import { useApp, useFormat } from "../context";
import type { OpenResult } from "../api";
import { RARITY_COLOR, RARITY_ORDER, rankOf } from "../rarity";
import { track } from "../track";
import { sfx, vibrate } from "../sound";

/* L'ouverture d'une boîte, plein écran. Le rituel des boosters, en quatre
 * temps :
 *
 * 1. Holo Worlds : on TOUCHE la boîte 3 à 5 fois (tapsFor, selon son
 *    prix) ; à chaque toucher, le couvercle saute un peu plus haut, la boîte
 *    s'écrase, le son monte. C'est le joueur qui ouvre, pas un bouton. (Le
 *    geste se règle dans BoxModel.tsx : OPEN_GESTURE = "hold" pour la
 *    maintenir enfoncée, "tap" pour un seul toucher) ;
 * 2. le couvercle saute, l'appel au serveur part (le tirage se fait là-bas,
 *    avant toute animation : rien de ce qu'on voit ne change l'objet) ;
 * 3. la lumière monte et change de couleur rareté par rareté jusqu'à celle
 *    de l'objet : plus il est rare, plus l'attente dure. Une seule règle : la
 *    lumière ne ment jamais, elle ne s'arrête qu'à la vraie rareté (pas de
 *    faux suspense qui retombe) ;
 * 4. l'objet apparaît, avec ce qu'il rapporte (nouveau, doublon, XP,
 *    niveau, série complète), et on enchaîne sur la suivante.
 *
 * Un toucher pendant la lumière passe directement à l'objet. */

type Phase = "ready" | "burst" | "rise" | "reveal";

/* Les confettis des objets épiques et légendaires : un éparpillement fixe,
   tiré une fois pour toutes d'un hasard prévisible (le rendu reste pur). */
const noise = (i: number, k: number) => {
    const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
};
const CONFETTI = Array.from({ length: 46 }, (_, i) => ({
    a: noise(i, 1) * 360,
    d: 120 + noise(i, 2) * 260,
    s: 4 + noise(i, 3) * 7,
    r: noise(i, 4) * 720 - 360,
    delay: noise(i, 5) * 0.25,
    hue: i % 3,
}));

const HOLD_MS = 850;
const STEP_MS = 420;

export default function Opening({
    box,
    onClose,
    onNext,
}: {
    box: string;
    onClose: () => void;
    onNext: (box: string) => void;
}) {
    const t = useTranslations("app.open");
    const tc = useTranslations("content");
    const { state, act, reduced } = useApp();
    const { n, m } = useFormat();
    const def = B.BOX_BY_ID[box];

    // La boîte qu'on ouvre : sa place dans la pile au moment où l'écran s'ouvre.
    const [index] = useState(() => state.prog.pile.indexOf(box));
    const [phase, setPhase] = useState<Phase>("ready");
    const [hold, setHold] = useState(0);
    const [taps, setTaps] = useState(0);
    const need = tapsFor(box);
    const [result, setResult] = useState<OpenResult | null>(null);
    const [step, setStep] = useState(0);
    const ref = useRef<HTMLDialogElement>(null);
    const holding = useRef(false);
    const raf = useRef(0);
    const timers = useRef<number[]>([]);

    useEffect(() => {
        const d = ref.current;
        if (d && !d.open) d.showModal();
        const ts = timers.current;
        return () => {
            cancelAnimationFrame(raf.current);
            ts.forEach((id) => window.clearTimeout(id));
        };
    }, []);

    const later = (fn: () => void, ms: number) => {
        timers.current.push(window.setTimeout(fn, ms));
    };

    const rank = result ? rankOf(result.rarity) : 0;
    const color = RARITY_COLOR[RARITY_ORDER[step]];

    const reveal = (r: OpenResult) => {
        setStep(rankOf(r.rarity));
        setPhase("reveal");
        const k = rankOf(r.rarity);
        sfx.reveal(k);
        vibrate(k >= 3 ? [20, 60, 30, 60, 60] : k >= 2 ? [16, 50, 24] : 14);
    };

    const fire = async () => {
        holding.current = false;
        setPhase("burst");
        sfx.burst();
        vibrate(30);
        const [r] = await Promise.all([
            act<OpenResult>({ action: "open", box, index }),
            new Promise((res) => setTimeout(res, reduced ? 150 : 650)),
        ]);
        if (!r) {
            onClose();
            return;
        }
        setResult(r);
        track("box_opened", { box, rarity: r.rarity, isNew: r.isNew });
        const k = rankOf(r.rarity);
        if (reduced) {
            reveal(r);
            return;
        }
        // La lumière passe par chaque rareté jusqu'à la bonne.
        setPhase("rise");
        setStep(0);
        sfx.rise(k);
        for (let i = 1; i <= k; i++) {
            later(() => {
                setStep(i);
                sfx.step(i);
                vibrate(8 + i * 4);
            }, i * STEP_MS);
        }
        later(() => reveal(r), (k + 1) * STEP_MS + 120);
    };

    // Maintenir pour ouvrir : la jauge monte tant qu'on tient, redescend sinon.
    const holdRef = useRef(0);
    const loop = () => {
        let last = performance.now();
        let lastTick = 0;
        const tick = (now: number) => {
            const dt = now - last;
            last = now;
            const h = holdRef.current;
            const next = holding.current
                ? Math.min(1, h + dt / (reduced ? 300 : HOLD_MS))
                : Math.max(0, h - dt / 300);
            holdRef.current = next;
            setHold(next);
            if (holding.current && now - lastTick > 90) {
                lastTick = now;
                sfx.charge(next);
                if (next > 0.4) vibrate(4);
            }
            if (next >= 1 && holding.current) {
                void fire();
                return;
            }
            if (next > 0 || holding.current)
                raf.current = requestAnimationFrame(tick);
        };
        cancelAnimationFrame(raf.current);
        raf.current = requestAnimationFrame(tick);
    };
    const press = () => {
        if (phase !== "ready") return;
        if (OPEN_GESTURE === "tap") {
            void fire();
            return;
        }
        if (OPEN_GESTURE === "taps") {
            // Un toucher de plus : le couvercle saute plus haut (--hold).
            if (taps >= need) return;
            const k = taps + 1;
            setTaps(k);
            setHold(k / need);
            sfx.knock(k / need);
            vibrate(6 + k * 5);
            // Le dernier saut se voit avant l'éclat.
            if (k >= need) later(() => void fire(), reduced ? 0 : 260);
            return;
        }
        holding.current = true;
        loop();
    };
    const release = () => {
        holding.current = false;
    };

    const skip = () => {
        if (phase === "rise" && result) {
            timers.current.forEach((id) => window.clearTimeout(id));
            timers.current = [];
            reveal(result);
        }
    };

    // Après l'ouverture, la suivante : la même sorte d'abord, sinon une autre.
    const pile = state.prog.pile;
    const sameLeft = pile.filter((b) => b === box).length;
    const next = sameLeft ? box : pile[0];

    const item = result ? B.ITEM_BY_ID[result.item] : null;
    const confetti = CONFETTI;

    /* Le texte sous la boîte : combien de touchers il reste. Au dernier,
       plus rien (pas de « encore 0 fois ») : le couvercle s'envole. */
    const hint =
        OPEN_GESTURE === "hold"
            ? t("hold")
            : OPEN_GESTURE === "tap"
              ? t("tap")
              : taps === 0
                ? t("taps", { count: need })
                : taps < need
                  ? t("tapsMore", { count: need - taps })
                  : null;

    return (
        <dialog
            ref={ref}
            className={`opening phase-${phase} rank-${rank}`}
            style={{ "--hue": def.hue, "--light": color } as CSSProperties}
            aria-label={tc(`boxes.${box}`)}
            onCancel={(e) => {
                e.preventDefault();
                if (phase === "ready" || phase === "reveal") onClose();
            }}
            onKeyDown={(e) => {
                if (
                    (e.key === " " || e.key === "Enter") &&
                    phase === "ready" &&
                    !e.repeat
                ) {
                    e.preventDefault();
                    press();
                }
            }}
            onKeyUp={(e) => {
                if (e.key === " " || e.key === "Enter") release();
            }}
        >
            <div className="opening-bg" aria-hidden="true">
                <div className="opening-light" />
                <div className="opening-rays" />
            </div>

            {phase === "ready" || phase === "reveal" ? (
                <button
                    type="button"
                    className="opening-close icon-btn"
                    onClick={onClose}
                    aria-label={t("close")}
                >
                    <Icon name="close" />
                </button>
            ) : null}

            {phase !== "reveal" ? (
                <div
                    className="opening-stage"
                    onPointerDown={(e) => {
                        (e.target as HTMLElement).setPointerCapture?.(
                            e.pointerId
                        );
                        press();
                        skip();
                    }}
                    onPointerUp={release}
                    onPointerCancel={release}
                    onContextMenu={(e) => e.preventDefault()}
                >
                    <div
                        className={`opening-box ${taps ? `tap-${taps % 2 ? "odd" : "even"}` : ""}`}
                        style={{ "--hold": hold } as CSSProperties}
                    >
                        <BoxModel
                            box={box}
                            size={190}
                            state={
                                phase === "ready"
                                    ? hold > 0
                                        ? "charge"
                                        : "idle"
                                    : "open"
                            }
                        />
                        <svg
                            className="hold-ring"
                            viewBox="0 0 100 100"
                            aria-hidden="true"
                        >
                            <circle cx="50" cy="50" r="46" pathLength="1" />
                            <circle
                                cx="50"
                                cy="50"
                                r="46"
                                pathLength="1"
                                className="hold-fill"
                                style={{
                                    strokeDashoffset: 1 - hold,
                                    opacity: hold > 0 ? 1 : 0,
                                }}
                            />
                        </svg>
                    </div>
                    <div className="opening-hint">
                        {phase === "ready" ? (
                            <>
                                <h2>{tc(`boxes.${box}`)}</h2>
                                <p>{hint}</p>
                            </>
                        ) : phase === "rise" ? (
                            <p className="rise-label">
                                {tc(`rarity.${RARITY_ORDER[step]}`)}
                            </p>
                        ) : null}
                    </div>
                </div>
            ) : null}

            {phase === "reveal" && result && item ? (
                <div className={`reveal r-${result.rarity}`}>
                    {rank >= 3 && !reduced ? (
                        <div className="confetti" aria-hidden="true">
                            {confetti.map((c, i) => (
                                <i
                                    key={i}
                                    style={
                                        {
                                            "--a": `${c.a}deg`,
                                            "--d": `${c.d}px`,
                                            "--sz": `${c.s}px`,
                                            "--rot": `${c.r}deg`,
                                            "--delay": `${c.delay}s`,
                                            background:
                                                c.hue === 0
                                                    ? RARITY_COLOR[
                                                          result.rarity
                                                      ]
                                                    : c.hue === 1
                                                      ? "#7cc8ff"
                                                      : def.hue,
                                        } as CSSProperties
                                    }
                                />
                            ))}
                        </div>
                    ) : null}
                    <div className="reveal-card">
                        <div className="reveal-art">
                            <ItemArt id={item.id} rarity={item.rarity} />
                        </div>
                        <div className="reveal-tags">
                            <span className={`rarity-tag r-${item.rarity}`}>
                                {tc(`rarity.${item.rarity}`)}
                            </span>
                            {result.isNew ? (
                                <span className="new-tag">{t("new")}</span>
                            ) : (
                                <span className="dup-tag">
                                    {t("duplicate", { count: result.count })}
                                </span>
                            )}
                        </div>
                        <h2 className="reveal-name">
                            {tc(`items.${item.id}`)}
                        </h2>
                        <p className="reveal-series">
                            {t("series", {
                                series: tc(`series.${result.series}`),
                            })}
                        </p>
                        {/* Sa valeur, à côté du prix de la boîte : plus ou
                            moins, c'est dit tel quel. */}
                        <p
                            className={`reveal-value ${def.price && item.value > def.price ? "is-up" : ""}`}
                        >
                            <Coin size={18} />
                            <b>{m(item.value)}</b>
                            {def.price ? (
                                <span>
                                    {t("vsBox", { price: m(def.price) })}
                                </span>
                            ) : null}
                        </p>
                        <div className="reveal-gains">
                            <span>
                                <Icon name="star" size={16} />{" "}
                                {t("xp", { xp: n(result.xp) })}
                            </span>
                        </div>
                    </div>

                    {result.levels.map((l) => (
                        <div key={l.level} className="reveal-banner is-level">
                            <Icon name="trophy" size={20} />
                            <span>
                                {t("levelUp", {
                                    n: l.level,
                                    box: tc(`boxes.${l.box}`),
                                })}
                            </span>
                            <BoxGlyph hue={B.BOX_BY_ID[l.box].hue} size={26} />
                        </div>
                    ))}
                    {result.seriesDone ? (
                        <Link
                            href="/collection"
                            className="reveal-banner is-series"
                            onClick={onClose}
                        >
                            <Icon name="sparkle" size={20} />
                            <span>
                                {t("seriesDone", {
                                    series: tc(`series.${result.series}`),
                                })}
                            </span>
                            <Icon name="chevron" size={18} />
                        </Link>
                    ) : null}

                    <div className="reveal-actions">
                        {next ? (
                            <button
                                type="button"
                                className="btn primary big"
                                autoFocus
                                onClick={() => {
                                    sfx.tap();
                                    onNext(next);
                                }}
                            >
                                <BoxGlyph
                                    hue={B.BOX_BY_ID[next].hue}
                                    size={24}
                                />
                                {next === box
                                    ? t("nextSame", { count: sameLeft })
                                    : t("nextOther", {
                                          box: tc(`boxes.${next}`),
                                      })}
                            </button>
                        ) : (
                            <Link
                                href="/shop"
                                className="btn primary big"
                                onClick={onClose}
                            >
                                <Icon name="bag" size={20} />
                                {t("toShop")}
                            </Link>
                        )}
                        <div className="row">
                            <Link
                                href="/collection"
                                className="btn"
                                onClick={onClose}
                            >
                                {t("toCollection")}
                            </Link>
                            <button
                                type="button"
                                className="btn"
                                onClick={onClose}
                            >
                                {t("done")}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </dialog>
    );
}
