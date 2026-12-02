"use client";

import { useState } from "react";
import { art } from "@/lib/art";
import { ITEM_ART } from "@/lib/game/content/boxes.js";

/* L'image d'un objet (art/kids/<id>.webp).
 * Tant qu'elle n'existe pas, ou si elle ne charge pas, un dessin de secours
 * prend sa place : un galet aux couleurs de la rareté, jamais une image
 * cassée. Un objet pas encore trouvé s'affiche en silhouette : on voit sa
 * forme, pas ses couleurs, l'envie de le trouver fait le reste. */

export default function ItemArt({
    id,
    rarity,
    hidden = false,
    size,
    className = "",
}: {
    id: string;
    rarity: string;
    /** Pas encore trouvé : silhouette. */
    hidden?: boolean;
    size?: number;
    className?: string;
}) {
    const [broken, setBroken] = useState(false);
    return (
        <span
            className={`item-art r-${rarity} ${hidden ? "is-hidden" : ""} ${className}`}
            style={size ? { width: size, height: size } : undefined}
            aria-hidden="true"
        >
            {broken ? (
                <svg viewBox="0 0 64 64" className="item-fallback">
                    <path
                        d="M32 6 54 18v28L32 58 10 46V18Z"
                        fill="currentColor"
                        opacity=".85"
                    />
                    <path
                        d="M32 6v52M10 18l22 12 22-12"
                        fill="none"
                        stroke="rgb(0 0 0 / .25)"
                        strokeWidth="2"
                    />
                </svg>
            ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={art(`${ITEM_ART}/${id}.webp`)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    onError={() => setBroken(true)}
                />
            )}
        </span>
    );
}
