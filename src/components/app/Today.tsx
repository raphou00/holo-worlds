"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import B from "@/lib/game/boxes.js";
import { art } from "@/lib/art";
import BoxModel from "./BoxModel";
import { Coin, Icon } from "./icons";
import { useApp, useFormat } from "./context";
import { sfx, vibrate } from "./sound";
import { useDuration, useNow } from "./time";

/* Ce qui revient chaque jour : la boîte gratuite, le cadeau du jour et les
 * missions. Les mêmes blocs servent aux fenêtres des médaillons du lobby
 * (Home.tsx) et à la page des boîtes (Boxes.tsx).
 *
 * Refaits le 27.11 parce que les fenêtres n'étaient pas claires : le temps
 * restant des missions passait sous le bouton de fermeture, les titres
 * étaient écrits deux fois, le texte de la boîte gratuite était coupé, et
 * les récompenses se lisaient mal (un petit cube gris pour une boîte, un
 * montant seul sur un bouton). Maintenant : un en-tête centré qui laisse la
 * place à la croix (SheetHead), les vraies images des caisses, chaque
 * récompense écrite à côté de ce qu'il faut faire, et des boutons qui disent
 * ce qu'ils font (« Prendre », « Ouvrir »). */

/** L'en-tête d'une fenêtre du lobby : le dessin du médaillon, le titre et
    une ligne dessous, centrés, avec une marge de chaque côté pour la croix. */
export function SheetHead({
    icon,
    title,
    sub,
}: {
    icon: string;
    title: string;
    sub?: ReactNode;
}) {
    return (
        <header className="today-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art(`future/ui-${icon}.webp`)} alt="" draggable={false} />
            <h2>{title}</h2>
            {sub ? <p>{sub}</p> : null}
        </header>
    );
}

/** Une récompense écrite en clair : des pièces, ou une caisse avec son nom. */
function Prize({
    coins,
    box,
    size = 34,
}: {
    coins?: number;
    box?: string;
    size?: number;
}) {
    const tc = useTranslations("content");
    const { m } = useFormat();
    if (box)
        return (
            <span className="prize is-box">
                <BoxModel box={box} size={size} />
                <span>{tc(`boxes.${box}`)}</span>
            </span>
        );
    return (
        <span className="prize">
            <Coin size={18} />
            {m(coins ?? 0)}
        </span>
    );
}

/** Une jauge avec son texte au milieu (missions, minuterie). */
function Gauge({ p, text }: { p: number; text: string }) {
    const w = Math.max(0, Math.min(1, p)) * 100;
    return (
        <span className="today-gauge">
            {w > 0 ? <i style={{ width: `${w}%` }} /> : null}
            <span>{text}</span>
        </span>
    );
}

/* ---------- La boîte gratuite ---------- */

/** Une caisse offerte toutes les six heures, deux au plus en réserve. On
    l'ouvre tout de suite, ou on la garde dans sa pile. */
export function FreePanel({ onDone }: { onDone?: () => void }) {
    const t = useTranslations("app.home.free");
    const tc = useTranslations("content");
    const { state, act, toast, reload, openBox } = useApp();
    const now = useNow();
    const dur = useDuration();
    const f = state.free;
    const [busy, setBusy] = useState(false);
    const ready = f.stock > 0;

    // La minuterie est passée : une boîte de plus nous attend.
    const asked = useRef<number | null>(null);
    useEffect(() => {
        if (f.nextAt && now >= f.nextAt && asked.current !== f.nextAt) {
            asked.current = f.nextAt;
            void reload();
        }
    }, [now, f.nextAt, reload]);

    const left = f.nextAt ? Math.max(0, f.nextAt - now) : 0;

    const claim = async (open: boolean) => {
        setBusy(true);
        const r = await act<{ box: string }>({ action: "claim-free" });
        setBusy(false);
        if (!r) return;
        if (open) {
            onDone?.();
            openBox(r.box);
            return;
        }
        sfx.gain();
        vibrate([8, 40, 12]);
        toast(t("got", { box: tc(`boxes.${r.box}`) }), "good");
    };

    return (
        <div className={`today-panel free-panel ${ready ? "is-ready" : ""}`}>
            <div className="free-stage">
                <BoxModel box={f.box} size={96} />
                {f.stock > 1 ? (
                    <span className="free-count">×{f.stock}</span>
                ) : null}
            </div>
            <p className="today-state">
                {ready ? t("ready", { count: f.stock }) : t("waiting")}
            </p>
            {/* Une boîte prête : le temps avant la suivante n'est qu'une
                ligne, pour ne pas faire concurrence au bouton. Rien de
                prêt : la jauge se remplit jusqu'à la prochaine. */}
            {!f.nextAt ? (
                <p className="today-note">{t("full", { max: f.max })}</p>
            ) : ready ? (
                <p className="today-note">{t("next", { time: dur(left) })}</p>
            ) : (
                <Gauge
                    p={1 - left / B.FREE.everyMs}
                    text={t("next", { time: dur(left) })}
                />
            )}
            {ready ? (
                <div className="today-actions">
                    <button
                        type="button"
                        className="btn primary big"
                        disabled={busy}
                        onClick={() => claim(true)}
                    >
                        {t("open")}
                    </button>
                    <button
                        type="button"
                        className="link-btn"
                        disabled={busy}
                        onClick={() => claim(false)}
                    >
                        {t("keep")}
                    </button>
                </div>
            ) : null}
            <p className="today-note">
                {t("rule", {
                    hours: B.FREE.everyMs / 3_600_000,
                    max: f.max,
                })}
            </p>
        </div>
    );
}

/* ---------- Le cadeau du jour ---------- */

/** Sept cases, une par jour, avec ce qu'elles donnent ; la septième, la plus
    belle, prend deux places. Un jour manqué ne remet jamais à zéro. */
export function DailyPanel() {
    const t = useTranslations("app.home.daily");
    const tc = useTranslations("content");
    const { state, act, toast } = useApp();
    const { m } = useFormat();
    const now = useNow();
    const dur = useDuration();
    const cal = state.calendar;
    const [busy, setBusy] = useState(false);
    // Le jour en cours : celui qu'on prend, ou celui qu'on vient de prendre.
    const today = cal.claimed ? (cal.step + 6) % 7 : cal.step;

    const claim = async () => {
        setBusy(true);
        const r = await act<{ step: number; coins: number; boxes: string[] }>({
            action: "claim-daily",
        });
        setBusy(false);
        if (!r) return;
        vibrate([10, 50, 14]);
        if (r.boxes.length) sfx.gain();
        else sfx.coins();
        toast(
            r.boxes.length
                ? t("gotBox", { box: tc(`boxes.${r.boxes[0]}`) })
                : t("gotCoins", { coins: m(r.coins) }),
            "good"
        );
    };

    return (
        <div className="today-panel daily-panel">
            <ol className="daily-grid">
                {(cal.days as { coins?: number; box?: string }[]).map(
                    (d, i) => {
                        const done = cal.claimed ? i <= today : i < cal.step;
                        const now_ = !done && i === today;
                        return (
                            <li
                                key={i}
                                className={`day ${done ? "is-done" : ""} ${now_ ? "is-today" : ""}`}
                            >
                                <small>{t("dayN", { n: i + 1 })}</small>
                                <Prize
                                    coins={d.coins}
                                    box={d.box}
                                    size={i === 6 ? 44 : 34}
                                />
                                {done ? (
                                    <span className="day-check">
                                        <Icon name="check" size={16} />
                                    </span>
                                ) : null}
                            </li>
                        );
                    }
                )}
            </ol>
            {cal.claimed ? (
                <p className="today-state">
                    {t("comeBackIn", { time: dur(B.nextDayAt(now) - now) })}
                </p>
            ) : (
                <div className="today-actions">
                    <button
                        type="button"
                        className="btn primary big"
                        disabled={busy}
                        onClick={claim}
                    >
                        {t("take", { n: today + 1 })}
                    </button>
                </div>
            )}
            <p className="today-note">{t("rule")}</p>
        </div>
    );
}

/* ---------- Les missions ---------- */

/** Le temps avant les nouvelles missions, pour l'en-tête. */
export function useMissionsReset() {
    const t = useTranslations("app.home.missions");
    const { state } = useApp();
    const now = useNow(30000);
    const dur = useDuration();
    return t("resets", { time: dur(state.missions.resetsAt - now) });
}

/** Trois missions du jour, chacune avec sa récompense écrite à côté et sa
    jauge ; « Prendre » quand elle est faite. Les trois réussies donnent en
    plus une caisse (le bonus, en bas). */
export function MissionsPanel() {
    const t = useTranslations("app.home.missions");
    const tc = useTranslations("content");
    const { state, act, toast } = useApp();
    const { m: money } = useFormat();
    const m = state.missions;
    const [busy, setBusy] = useState<string | null>(null);
    const claimed = m.list.filter((x) => x.claimed).length;

    const claim = async (id: string) => {
        setBusy(id);
        const r = await act<{ coins: number; boxes: string[] }>({
            action: "mission",
            id: id as "open",
        });
        setBusy(null);
        if (!r) return;
        vibrate(10);
        if (r.boxes.length) {
            sfx.gain();
            toast(t("gotBox", { box: tc(`boxes.${r.boxes[0]}`) }), "good");
        } else {
            sfx.coins();
            toast(t("gotCoins", { coins: money(r.coins) }), "good");
        }
    };

    return (
        <div className="today-panel">
            <ul className="mission-list">
                {m.list.map((x) => {
                    const done = x.progress >= x.goal;
                    return (
                        <li
                            key={x.id}
                            className={`mission-card ${x.claimed ? "is-claimed" : done ? "is-done" : ""}`}
                        >
                            <div className="mission-top">
                                <b>{t(`list.${x.id}`, { count: x.goal })}</b>
                                <Prize coins={x.coins} />
                            </div>
                            {x.claimed ? (
                                <span className="mission-claimed">
                                    <Icon name="check" size={16} />
                                    {t("claimed")}
                                </span>
                            ) : done ? (
                                <button
                                    type="button"
                                    className="btn primary"
                                    disabled={busy === x.id}
                                    onClick={() => claim(x.id)}
                                >
                                    {t("take")}
                                </button>
                            ) : (
                                <Gauge
                                    p={x.progress / x.goal}
                                    text={t("progress", {
                                        n: Math.min(x.progress, x.goal),
                                        goal: x.goal,
                                    })}
                                />
                            )}
                        </li>
                    );
                })}
                <li
                    className={`mission-card is-bonus ${m.bonus.claimed ? "is-claimed" : m.bonus.ready ? "is-done" : ""}`}
                >
                    <div className="mission-top">
                        <b>{t("bonusTitle")}</b>
                        <Prize box={m.bonus.box} />
                    </div>
                    {m.bonus.claimed ? (
                        <span className="mission-claimed">
                            <Icon name="check" size={16} />
                            {t("claimed")}
                        </span>
                    ) : m.bonus.ready ? (
                        <button
                            type="button"
                            className="btn primary"
                            disabled={busy === "bonus"}
                            onClick={() => claim("bonus")}
                        >
                            {t("take")}
                        </button>
                    ) : (
                        <Gauge
                            p={claimed / m.list.length}
                            text={t("bonusProgress", {
                                n: claimed,
                                total: m.list.length,
                            })}
                        />
                    )}
                </li>
            </ul>
        </div>
    );
}
