"use client";

import { Capacitor } from "@capacitor/core";
import { loadLocal } from "./local";

/* Ce que le jeu fait en plus quand il tourne dans Capacitor (un vrai
 * téléphone) : le bouton retour d'Android, et un rappel local, sans serveur
 * ni compte : « ta boîte gratuite est prête ». Il est programmé quand l'app
 * passe en arrière-plan, pour l'heure exacte où la boîte arrive, et annulé
 * au retour : on ne prévient jamais de quelque chose que le joueur a déjà
 * sous les yeux. Rien de répété : un rappel au plus par absence.
 *
 * Dans un navigateur (`bun run dev`), tout ceci ne fait rien. Pas encore
 * essayé sur un vrai téléphone : voir docs/APP.md. */

const IDS = { free: 1 };
const ASKED = "holoworlds:notify-asked";

export type ReminderTexts = { freeTitle: string; freeBody: string };

const native = () => Capacitor.isNativePlatform();

/** Le bouton retour d'Android : revenir d'une vue, ou quitter depuis l'accueil. */
export async function startNative() {
    if (!native()) return;
    const { App } = await import("@capacitor/app");
    await App.addListener("backButton", ({ canGoBack }) => {
        if (canGoBack && window.location.pathname !== "/")
            window.history.back();
        else void App.exitApp();
    });
}

/** Demande, une seule fois, le droit d'envoyer le rappel : après la
    première partie jouée, quand le joueur sait de quoi on parle. */
export async function askReminders(gamesPlayed: number) {
    if (!native() || gamesPlayed < 1) return;
    try {
        if (window.localStorage.getItem(ASKED)) return;
        window.localStorage.setItem(ASKED, "1");
    } catch {
        return;
    }
    const { LocalNotifications } =
        await import("@capacitor/local-notifications");
    await LocalNotifications.requestPermissions();
}

/** Annule les rappels en attente : le joueur est revenu. */
export async function clearReminders() {
    if (!native()) return;
    const { LocalNotifications } =
        await import("@capacitor/local-notifications");
    await LocalNotifications.cancel({
        notifications: Object.values(IDS).map((id) => ({ id })),
    });
}

/** Programme les rappels d'après la partie gardée sur l'appareil. */
export async function scheduleReminders(texts: ReminderTexts) {
    if (!native()) return;
    const { LocalNotifications } =
        await import("@capacitor/local-notifications");
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") return;
    const st = await loadLocal();
    const now = Date.now();
    const list = [];
    if (st.free.stock < 1 && st.free.nextAt && st.free.nextAt > now) {
        list.push({
            id: IDS.free,
            title: texts.freeTitle,
            body: texts.freeBody,
            schedule: { at: new Date(st.free.nextAt) },
        });
    }
    await clearReminders();
    if (list.length) await LocalNotifications.schedule({ notifications: list });
}
