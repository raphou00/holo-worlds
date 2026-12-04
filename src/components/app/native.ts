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

/* Le partage du score sur Android (4 décembre 2026). La WebView d'Android
   n'a pas le partage du navigateur (navigator.share) : le message (le score
   et l'adresse du jeu) passe par celui de Capacitor. Du texte seulement :
   WhatsApp laissait tomber le texte, donc le lien, quand une image partait
   avec ; l'aperçu sous le lien vient des balises Open Graph du site.
   iOS garde navigator.share, que sa WebView connaît. */

/** Partage le message par le partage d'Android. Renvoie false hors Android
    (le navigateur s'en charge) ; lève une erreur si le partage échoue, pour
    que l'écran copie le message à la place. */
export async function shareNative(text: string): Promise<boolean> {
    if (Capacitor.getPlatform() !== "android") return false;
    const { Share } = await import("@capacitor/share");
    try {
        await Share.share({ text });
    } catch (e) {
        // Le joueur a fermé le partage sans choisir : rien de plus à faire.
        if (/cancel/i.test(String((e as Error)?.message ?? e))) return true;
        throw e;
    }
    return true;
}
