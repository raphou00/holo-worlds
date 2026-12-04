"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import C from "@/lib/game/cascade.js";
import { useApp } from "../context";
import { sfx, vibrate } from "../sound";
import { art } from "@/lib/art";
import { pathOf } from "../worldPaths";

/* La carte des niveaux (/map), par monde : un chemin de niveaux qui serpente,
 * les étoiles gagnées sous chacun, le niveau où on en est qui bat. Toucher un
 * niveau réussi le rejoue (pour ses étoiles) ; toucher le niveau en cours le
 * lance. Le monde suivant se montre déjà, fermé : on voit ce qui attend.
 *
 * Un monde = WORLDS.size niveaux (content/cascade.js) ; ses objets
 * remplacent les fruits sur le plateau. Sous le titre du monde, son fond de
 * carte dessiné, entier et une seule fois, avec un bouton par niveau posé sur
 * le chemin de l'image (worldPaths.ts). */

export default function MapView() {
    const t = useTranslations("app.map");
    const tc = useTranslations("content");
    const { state, act } = useApp();
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const reached = state.cz.level;
    const stars = state.cz.stars as Record<string, number>;
    const current = C.worldOf(reached).index;
    /* Tous les mondes, au moins une fois (20) : les mondes ouverts avec leur
       chemin, le suivant aussi (fermé, pour voir ce qui attend), les autres
       en simple bandeau fermé. Après le dernier, la boucle continue : un
       tour de plus apparaît quand on y arrive. */
    const worlds = Array.from(
        { length: Math.max(C.WORLDS.list.length, current + 2) },
        (_, i) => C.worldOf(i * C.WORLDS.size + 1)
    );

    /* À l'arrivée, la carte descend jusqu'au niveau en cours. */
    const here = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        here.current?.scrollIntoView({ block: "center" });
    }, []);

    const play = async (level: number) => {
        if (busy || level > reached) return;
        sfx.tap();
        vibrate(4);
        setBusy(true);
        const r = await act({ action: "cascade-start", level });
        setBusy(false);
        if (r) router.push("/play");
    };

    return (
        <div className="map-view">
            <h1 className="map-title">{t("title")}</h1>
            {worlds.map((w) => {
                const open = w.first <= reached;
                const levels = Array.from(
                    { length: C.WORLDS.size },
                    (_, k) => w.first + k
                );
                const got = levels.reduce((s, n) => s + (stars[n] ?? 0), 0);
                const points = pathOf(w.id);
                return (
                    <section
                        key={w.index}
                        className={`map-world ${open ? "" : "is-locked"}`}
                        aria-label={tc(`series.${w.id}`)}
                    >
                        <header className="map-world-head">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                className="map-world-ic"
                                src={art(`future/badge-${w.id}.webp`)}
                                alt=""
                                draggable={false}
                            />
                            <b>
                                <small>{t("world", { n: w.index + 1 })}</small>
                                {tc(`series.${w.id}`)}
                            </b>
                            <span className="map-world-stars">
                                {open
                                    ? `★ ${got} / ${C.WORLDS.size * 3}`
                                    : t("locked", { n: w.first })}
                            </span>
                        </header>
                        {/* Les six objets du plateau dans ce monde. */}
                        <div className="map-world-syms" aria-hidden="true">
                            {w.symbols.map((s) => (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    key={s.image}
                                    src={art(`kids/${s.image}.webp`)}
                                    alt=""
                                    draggable={false}
                                />
                            ))}
                        </div>
                        {w.index > current + 1 ? null : (
                            <ol
                                className="map-path"
                                /* Le fond dessiné du monde (uiArtSlots.ts),
                                   s'il existe : sinon « none » et le fond
                                   crème reste. */
                                style={
                                    {
                                        "--map-bg": `var(--art-map-${w.id}, none)`,
                                    } as CSSProperties
                                }
                            >
                                {levels.map((n, k) => {
                                    const done = n < reached;
                                    const now = n === reached;
                                    const s = stars[n] ?? 0;
                                    const hard = C.level(n).hard;
                                    return (
                                        <li
                                            key={n}
                                            style={{
                                                left: `${points[k][0]}%`,
                                                top: `${points[k][1]}%`,
                                            }}
                                        >
                                            <button
                                                type="button"
                                                ref={now ? here : undefined}
                                                className={[
                                                    "map-node",
                                                    done ? "is-done" : "",
                                                    now ? "is-now" : "",
                                                    hard ? "is-hard" : "",
                                                ].join(" ")}
                                                disabled={!done && !now}
                                                aria-label={t(
                                                    now
                                                        ? "playLevel"
                                                        : done
                                                          ? "replayLevel"
                                                          : "lockedLevel",
                                                    { n, stars: s }
                                                )}
                                                onClick={() => void play(n)}
                                            >
                                                <b>{n}</b>
                                                {done ? (
                                                    <span
                                                        className="map-stars"
                                                        aria-hidden="true"
                                                    >
                                                        {[1, 2, 3].map((x) => (
                                                            <i
                                                                key={x}
                                                                className={
                                                                    x <= s
                                                                        ? "is-on"
                                                                        : ""
                                                                }
                                                            >
                                                                ★
                                                            </i>
                                                        ))}
                                                    </span>
                                                ) : null}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </section>
                );
            })}
        </div>
    );
}
