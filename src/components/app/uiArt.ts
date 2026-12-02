"use client";

import { art } from "@/lib/art";
import { UI_ART_SLOTS } from "./uiArtSlots";

/* Holo Worlds : les images générées du décor (art/ui/, entrées dans
 * content/ui-art.json, et art/cascade/ pour les nuages). Le thème
 * (src/styles/royaume.css) lit chaque image dans une variable --art-… qui
 * n'existe pas tant que le fichier manque : c'est alors le dessin CSS de
 * secours qui s'affiche. Le layout serveur a regardé quels fichiers existent
 * (src/lib/ui-art.ts, liste `present`) : on ne charge que ceux-là, aucune
 * requête ne part vers une image absente (plus de 404 dans la console).
 * Celles qui arrivent définissent leur variable sur <html>. Les emplacements
 * sont dans uiArtSlots.ts. */

let done = false;

export function loadUiArt(present: readonly string[]) {
    if (done || typeof window === "undefined") return;
    done = true;
    const have = new Set(present);
    const root = document.documentElement.style;
    for (const [variable, files, layers] of UI_ART_SLOTS) {
        const file = files.find((f) => have.has(f));
        if (!file) continue;
        const src = art(`${file}.webp`);
        const img = new Image();
        img.onload = () => {
            root.setProperty(variable, `url("${src}") ${layers}`);
            // « has-art-frame »… : le thème peut retirer ses ombres CSS.
            document.documentElement.classList.add(`has${variable.slice(1)}`);
        };
        img.src = src;
    }
}
