"use client";

import "./rename";
import { routing, type Locale } from "@/i18n/routing";

/* La langue du jeu, choisie sur l'appareil : celle que le joueur a réglée
 * dans son profil, sinon celle du téléphone, sinon l'anglais. Il n'y a ni
 * compte ni serveur pour la retenir : elle est gardée dans le stockage de
 * l'appareil et relue au lancement (AppShell.tsx). */

const KEY = "holoworlds:locale";

const known = (v: string | null | undefined): v is Locale =>
    !!v && (routing.locales as readonly string[]).includes(v);

export const pickLocale = (): Locale => {
    try {
        const saved = window.localStorage.getItem(KEY);
        if (known(saved)) return saved;
    } catch {
        // Stockage refusé : on suit la langue du téléphone.
    }
    for (const tag of navigator.languages ?? [navigator.language]) {
        const short = tag.slice(0, 2).toLowerCase();
        if (known(short)) return short;
    }
    return routing.defaultLocale;
};

/** Passe le jeu dans une autre langue. La page se recharge : l'appli est
    montée une seule fois avec les textes de sa langue, elle ne se retraduit
    pas à chaud. */
export const switchLocale = (to: Locale) => {
    try {
        window.localStorage.setItem(KEY, to);
    } catch {
        // Stockage refusé : la langue du téléphone restera.
    }
    window.location.reload();
};
