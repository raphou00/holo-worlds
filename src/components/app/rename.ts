"use client";

/* Le jeu s'est appelé Holocrate, puis Holo Fruits, avant de devenir Holo
 * Worlds (1er décembre 2026, quand les 20 mondes ont remplacé les seuls
 * fruits) :
 * ce qu'il gardait sur l'appareil (la partie, la langue, le mode d'emploi
 * déjà vu) était rangé sous l'ancien nom. Au premier lancement après le
 * changement, on recopie ces entrées sous le nouveau nom, pour que
 * personne ne perde sa partie. L'ancienne entrée est retirée une fois
 * recopiée ; une entrée qui existe déjà sous le nouveau nom n'est jamais
 * écrasée.
 *
 * Ce module s'exécute à l'import : locale.ts et local.ts l'importent en
 * premier, avant de lire quoi que ce soit. */

// Les anciens noms, du plus ancien au plus récent : le plus récent gagne.
const OLDS = ["holocrate:", "holofruits:"];
const NEW = "holoworlds:";

if (typeof window !== "undefined") {
    try {
        const ls = window.localStorage;
        for (const OLD of [...OLDS].reverse()) {
            const old: string[] = [];
            for (let i = 0; i < ls.length; i++) {
                const k = ls.key(i);
                if (k?.startsWith(OLD)) old.push(k);
            }
            for (const k of old) {
                const to = NEW + k.slice(OLD.length);
                const v = ls.getItem(k);
                if (v !== null && ls.getItem(to) === null) ls.setItem(to, v);
                ls.removeItem(k);
            }
        }
    } catch {
        // Stockage refusé : rien à recopier.
    }
}

export {};
