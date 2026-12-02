"use client";

import type { CSSProperties } from "react";
import B from "@/lib/game/boxes.js";
import { art } from "@/lib/art";
import Box3D from "./Box3D";

/* La boîte telle que l'appli la montre, partout où elle est grande : la pile
 * de l'accueil, la boutique, l'ouverture. Les vues ne parlent qu'à ce
 * composant, jamais à Box3D directement.
 *
 * C'est le point de passage prévu pour three.js. Aujourd'hui, la boîte est
 * dessinée en CSS 3D (Box3D.tsx) avec un reflet holographique en dégradés ;
 * demain, un rendu WebGL (modèle, matière irisée, lumière) prendra sa place
 * ici, sans toucher aux vues : il reçoit la même boîte, la même taille, le
 * même état (« idle », « charge » quand on la tient, « open »). Les scènes
 * autour (.stage, .shop-art, .opening-box) gardent une taille fixe et un fond
 * transparent pour accueillir un <canvas> tel quel.
 *
 * Le geste d'ouverture (maintenir, toucher, gratter) n'est pas encore
 * décidé : il se règle ici aussi, une seule fois, pour toute l'appli. */

/** Le moteur de rendu des boîtes. "three" n'existe pas encore. */
export const BOX_RENDERER: "css" | "three" = "css";

/** Comment on ouvre une boîte : la maintenir enfoncée, un simple toucher, ou
    (Holo Worlds) plusieurs touchers, le couvercle sautant de plus en plus
    haut. Opening.tsx lit cette valeur. */
export const OPEN_GESTURE: "hold" | "tap" | "taps" = "taps";

/** Chaque boîte est un coffre dessiné, à son nom : art/future/crate-<id>.webp
    (wood, toy, candy, gift, ocean, space, star, magic, gold, holo). Une
    boîte sans dessin garde le cube CSS. */
const CRATES = new Set(B.BOXES.map((b: { id: string }) => b.id));

/** Combien de touchers pour ouvrir : 3 pour les petites boîtes, 5 pour les
    plus chères (le suspense grandit avec le prix). */
export const tapsFor = (box: string) => {
    const price = B.BOX_BY_ID[box]?.price ?? 0;
    return price >= 50000 ? 5 : price >= 10000 ? 4 : 3;
};

export default function BoxModel({
    box,
    size,
    spin = false,
    state,
    className = "",
    style,
}: {
    box: string;
    /** Arête en pixels ; sans elle, la feuille de style décide (--s). */
    size?: number;
    spin?: boolean;
    state?: "idle" | "charge" | "open";
    className?: string;
    style?: CSSProperties;
}) {
    const def = B.BOX_BY_ID[box];
    const crate = CRATES.has(box) ? box : null;
    if (crate) {
        /* Le coffre dessiné, en deux couches de la même image : le corps, et
           le haut (le couvercle) découpé par-dessus, qui peut sauter seul
           (royaume.css, .crate-lid). Il garde la classe box3d pour suivre
           les mêmes tailles (--s) que le cube partout dans l'appli. */
        const src = art(`future/crate-${crate}.webp`);
        return (
            <div
                className={`box3d crate ${spin ? "is-spin" : ""} ${state ? `is-${state}` : ""} ${className}`}
                style={
                    {
                        "--hue": def?.hue ?? "#9a9aab",
                        ...(size ? { "--s": `${size}px` } : {}),
                        ...style,
                    } as CSSProperties
                }
                aria-hidden="true"
            >
                <span className="crate-glow" />
                <span className="crate-shadow" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    className="crate-body"
                    src={src}
                    alt=""
                    draggable={false}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="crate-lid" src={src} alt="" draggable={false} />
            </div>
        );
    }
    /* Trois rangs de finition (Box3D) pour dix boîtes : sous 10.-, jusqu'à
       75.-, puis les plus chères. */
    const price = def?.price ?? 0;
    const tier = price >= 7500 ? 2 : price >= 1000 ? 1 : 0;
    return (
        <Box3D
            hue={def?.hue ?? "#9a9aab"}
            tier={tier}
            size={size}
            spin={spin}
            state={state}
            holo
            className={className}
            style={style}
        />
    );
}
