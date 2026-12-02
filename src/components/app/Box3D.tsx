"use client";

import type { CSSProperties } from "react";

/* Une boîte en vrai volume : six faces posées en CSS 3D, un couvercle à part
 * (il s'envole à l'ouverture) et un ruban. Aucune image : la couleur de la
 * boîte vient de son contenu (`hue` dans src/lib/game/content/boxes.js), le
 * reste est calculé (faces plus claires en haut, plus sombres sur le côté),
 * ce qui permet de changer de thème sans redessiner.
 *
 * Le rang (`tier`, 0 à 2) ajoute des détails : un ruban pour la boîte du
 * milieu, des liserés dorés et une couronne pour la plus rare. Quand le thème
 * définitif sera choisi (cartons à trous, caisses de transport, paniers…), ce
 * composant est le seul à remplacer, ou à habiller d'une illustration. */

const FACES = ["front", "back", "right", "left", "top", "bottom"] as const;

export default function Box3D({
    hue,
    tier = 0,
    size,
    className = "",
    spin = false,
    state,
    holo = false,
    style,
}: {
    hue: string;
    tier?: number;
    /** Arête du cube, en pixels. Sans elle, c'est la feuille de style qui
     *  la fixe (--s), ce qui permet de la changer selon l'écran. */
    size?: number;
    className?: string;
    /** Tourne lentement sur elle-même (l'accueil, la boutique). */
    spin?: boolean;
    /** L'étape de l'ouverture : la boîte tremble, puis s'ouvre. */
    state?: "idle" | "charge" | "open";
    /** Le reflet holographique, multicolore, qui glisse sur les faces. */
    holo?: boolean;
    style?: CSSProperties;
}) {
    return (
        <div
            className={`box3d tier-${tier} ${spin ? "is-spin" : ""} ${
                holo ? "is-holo" : ""
            } ${state ? `is-${state}` : ""} ${className}`}
            style={
                {
                    "--hue": hue,
                    ...(size ? { "--s": `${size}px` } : {}),
                    ...style,
                } as CSSProperties
            }
            aria-hidden="true"
        >
            <div className="box3d-rig">
                <div className="box3d-body">
                    {FACES.map((f) => (
                        <i key={f} className={`box3d-face f-${f}`}>
                            {f !== "bottom" && f !== "top" ? (
                                <b className="box3d-band" />
                            ) : null}
                            {f === "front" ? <Emblem tier={tier} /> : null}
                        </i>
                    ))}
                </div>
                <div className="box3d-lid">
                    {FACES.map((f) => (
                        <i key={f} className={`box3d-face f-${f}`}>
                            {f === "top" ? (
                                <b className="box3d-band cross" />
                            ) : null}
                        </i>
                    ))}
                </div>
                <div className="box3d-glow" />
            </div>
            <div className="box3d-shadow" />
        </div>
    );
}

/* Le motif sur la face avant : un « H » arrondi, la marque Holo Worlds, et pour
   les boîtes chères une couronne. */
function Emblem({ tier }: { tier: number }) {
    return (
        <svg className="box3d-emblem" viewBox="0 0 64 64">
            {tier >= 2 ? (
                <path
                    d="M14 22 L22 30 L32 16 L42 30 L50 22 L46 40 H18 Z"
                    fill="currentColor"
                    opacity=".95"
                />
            ) : (
                <path
                    d="M22 18 V46 M42 18 V46 M22 32 H42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            )}
        </svg>
    );
}

/* La même boîte, à plat et en tout petit (calendrier, missions, listes) : un
   dessin en perspective cavalière, trois faces, sans 3D CSS. */
export function BoxGlyph({ hue, size = 28 }: { hue: string; size?: number }) {
    return (
        <svg
            className="box-glyph"
            viewBox="0 0 32 32"
            width={size}
            height={size}
            style={{ "--hue": hue } as CSSProperties}
            aria-hidden="true"
        >
            <path d="M16 3 28 9v14l-12 6-12-6V9Z" className="g-side" />
            <path d="M16 3 28 9l-12 6L4 9Z" className="g-top" />
            <path d="M4 9l12 6v14L4 23Z" className="g-front" />
            <path d="M10 6l12 6v4" className="g-band" />
        </svg>
    );
}
