"use client";

import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
} from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import B from "@/lib/game/boxes.js";
import { BoxGlyph } from "../Box3D";
import BoxModel from "../BoxModel";
import { Icon } from "../icons";
import { useApp } from "../context";
import { sfx, vibrate } from "../sound";
import { useDuration, useNow } from "../time";
import {
    DailyPanel,
    FreePanel,
    MissionsPanel,
    useMissionsReset,
} from "../Today";

/* Holo Worlds : les boîtes ont leur propre page (/boxes, onglet « Boîtes »
 * du menu du bas), pour que le lobby reste un écran de jeu aéré.
 *
 * La pile de boîtes à ouvrir, en grand, et dessous ce qui attend
 * aujourd'hui (boîte gratuite, cadeau du jour, missions). Les boîtes sont
 * regroupées par sorte, chaque tas dans un carrousel : on glisse d'un tas à
 * l'autre, on touche celui du milieu pour l'ouvrir. C'est le rituel des
 * boosters : on voit ce qu'on a avant de l'ouvrir, et l'ouverture est un
 * moment à part (Opening.tsx). La boîte elle-même passe par BoxModel, prêt à
 * accueillir un rendu three.js. */

export default function Boxes() {
    const t = useTranslations("app.home");
    const tl = useTranslations("app.lobby");
    const missionsReset = useMissionsReset();
    return (
        <div className="home boxes-view">
            <Stage />
            <div className="today">
                <h2 className="section-title">{t("today")}</h2>
                {/* Les mêmes blocs que les fenêtres du lobby (Today.tsx). */}
                <section className="card today-card">
                    <h3>{tl("free")}</h3>
                    <FreePanel />
                </section>
                <section className="card today-card">
                    <h3>{tl("daily")}</h3>
                    <DailyPanel />
                </section>
                <section className="card today-card">
                    <h3>{tl("missions")}</h3>
                    <p className="today-sub">{missionsReset}</p>
                    <MissionsPanel />
                </section>
                <p className="home-fine">
                    {t.rich("fine", {
                        link: (c) => c,
                        privacy: (c) => c,
                    })}
                </p>
            </div>
        </div>
    );
}

function Stage() {
    const t = useTranslations("app.home");
    const tc = useTranslations("content");
    const { state, openBox, reduced } = useApp();

    // Les tas, dans l'ordre des boîtes ; seulement ceux qui ont au moins une boîte.
    const stacks = useMemo(() => {
        const count: Record<string, number> = {};
        for (const id of state.prog.pile) count[id] = (count[id] || 0) + 1;
        return B.BOXES.filter((b) => count[b.id]).map((b) => ({
            ...b,
            count: count[b.id],
        }));
    }, [state.prog.pile]);

    // Le tas montré : celui de la dernière boîte arrivée, puis le choix du joueur.
    const top = state.prog.pile[0];
    const [selId, setSelId] = useState<string | undefined>(top);
    const [dropped, setDropped] = useState<string | null>(null);
    const total = state.prog.pile.length;
    const lastTotal = useRef(total);
    useEffect(() => {
        // Une boîte vient d'arriver : on la montre, avec sa chute.
        if (total > lastTotal.current && top) {
            setSelId(top);
            setDropped(top);
            const id = window.setTimeout(() => setDropped(null), 900);
            lastTotal.current = total;
            return () => window.clearTimeout(id);
        }
        lastTotal.current = total;
    }, [total, top]);

    let sel = stacks.findIndex((s) => s.id === selId);
    if (sel < 0) sel = 0;
    const cur = stacks[sel];

    const go = (d: number) => {
        const i = Math.max(0, Math.min(stacks.length - 1, sel + d));
        if (i !== sel) {
            sfx.swipe();
            vibrate(5);
            setSelId(stacks[i].id);
        }
    };

    // Glisser du doigt : au-delà de 40 px, on passe au tas voisin.
    const drag = useRef<{ x: number } | null>(null);

    if (!cur) return <EmptyStage />;

    return (
        <section
            className="stage"
            style={{ "--hue": cur.hue } as CSSProperties}
            aria-label={t("pile")}
        >
            <div className="stage-halo" aria-hidden="true" />
            <div
                className="carousel"
                tabIndex={0}
                role="listbox"
                aria-label={t("pile")}
                aria-activedescendant={`stack-${cur.id}`}
                onKeyDown={(e) => {
                    if (e.key === "ArrowLeft") go(-1);
                    if (e.key === "ArrowRight") go(1);
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openBox(cur.id);
                    }
                }}
                onPointerDown={(e) => {
                    drag.current = { x: e.clientX };
                }}
                onPointerUp={(e) => {
                    const d = drag.current;
                    drag.current = null;
                    if (!d) return;
                    const dx = e.clientX - d.x;
                    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
                }}
            >
                {stacks.map((s, i) => {
                    const o = i - sel;
                    const a = Math.abs(o);
                    const style = {
                        "--x": `${o * 72}%`,
                        "--z": `${-a * 220}px`,
                        "--ry": `${o * -20}deg`,
                        "--op": a > 2 ? 0 : 1 - a * 0.45,
                        zIndex: 10 - a,
                    } as CSSProperties;
                    return (
                        <button
                            key={s.id}
                            id={`stack-${s.id}`}
                            type="button"
                            role="option"
                            aria-selected={o === 0}
                            className={`slot ${o === 0 ? "is-on" : ""} ${dropped === s.id ? "is-drop" : ""}`}
                            style={style}
                            tabIndex={-1}
                            onClick={() => {
                                if (o === 0) openBox(s.id);
                                else go(o);
                            }}
                            aria-label={`${tc(`boxes.${s.id}`)} ×${s.count}`}
                        >
                            <span className="stack">
                                {/* Derrière la boîte, ses sœurs du même tas :
                                    on voit qu'il y en a plusieurs sans
                                    pastille de nombre. */}
                                {Array.from(
                                    { length: Math.min(s.count - 1, 2) },
                                    (_, k) => (
                                        <span
                                            key={k}
                                            className={`stack-ghost g${k + 1}`}
                                        >
                                            <BoxModel box={s.id} />
                                        </span>
                                    )
                                )}
                                <BoxModel
                                    box={s.id}
                                    spin={o === 0 && !reduced}
                                />
                            </span>
                        </button>
                    );
                })}
            </div>
            {stacks.length > 1 ? (
                <>
                    <button
                        type="button"
                        className="stage-arrow is-prev icon-btn"
                        disabled={sel === 0}
                        onClick={() => go(-1)}
                        aria-label={t("prev")}
                    >
                        <Icon name="back" />
                    </button>
                    <button
                        type="button"
                        className="stage-arrow is-next icon-btn"
                        disabled={sel === stacks.length - 1}
                        onClick={() => go(1)}
                        aria-label={t("next")}
                    >
                        <Icon name="chevron" />
                    </button>
                </>
            ) : null}
            <div className="stage-info">
                <h1 className="stage-title">{tc(`boxes.${cur.id}`)}</h1>
                <p className="stage-sub">{t("inPile", { count: cur.count })}</p>
                <button
                    type="button"
                    className="btn primary big open-btn"
                    onClick={() => openBox(cur.id)}
                >
                    {t("open")}
                </button>
                {stacks.length > 1 ? (
                    <div className="dots" aria-hidden="true">
                        {stacks.map((s, i) => (
                            <i
                                key={s.id}
                                className={i === sel ? "is-on" : ""}
                            />
                        ))}
                    </div>
                ) : null}
            </div>
        </section>
    );
}

/* Plus rien à ouvrir : on dit quand arrive la prochaine boîte gratuite, et où
   en trouver d'autres. Jamais un écran vide. */
function EmptyStage() {
    const t = useTranslations("app.home");
    const { state } = useApp();
    const now = useNow();
    const dur = useDuration();
    const next = state.free.nextAt;
    return (
        <section className="stage is-empty">
            <div className="empty-box" aria-hidden="true">
                <BoxGlyph hue="#c7c7cc" size={110} />
            </div>
            <div className="stage-info">
                <h1 className="stage-title">{t("empty.title")}</h1>
                <p className="stage-sub">
                    {state.free.stock > 0
                        ? t("empty.freeReady")
                        : next
                          ? t("empty.nextFree", { time: dur(next - now) })
                          : t("empty.text")}
                </p>
                <Link href="/shop" className="btn primary big">
                    {t("empty.shop")}
                </Link>
            </div>
        </section>
    );
}
