"use client";

import { createContext, useContext } from "react";
import { useLocale, useTranslations } from "next-intl";
import { INTL_LOCALE } from "@/lib/i18n/catalog";
import { formatNumber } from "@/lib/i18n/number";
import type { AppState, BoxAction } from "./api";
import type { BoxView } from "@/lib/game/engine";

/* Ce que la coquille (App.tsx) partage avec ses vues : l'état du joueur, une
 * façon de jouer une action, les toasts, l'ouverture d'une boîte et la
 * partie. Les vues ne touchent jamais à la sauvegarde elles-mêmes :
 * elles passent par `act`, qui garde l'état à jour et montre les refus. */

export type ToastKind = "info" | "good" | "bad";

export type AppApi = {
    state: AppState;
    reload: () => Promise<void>;
    /** Joue une action ; renvoie son résultat, ou null si elle est refusée
        (le refus est déjà montré). */
    act: <R = Record<string, unknown>>(a: BoxAction) => Promise<R | null>;
    /** Remplace l'état (une action qui a tout renvoyé). */
    setView: (v: BoxView) => void;
    toast: (text: string, kind?: ToastKind) => void;
    /** Lance l'ouverture d'une boîte de la pile. */
    openBox: (boxId: string) => void;
    /** Animations réduites (réglage du système). */
    reduced: boolean;
};

export const AppContext = createContext<AppApi | null>(null);

export const useApp = (): AppApi => {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("useApp outside <App>");
    return ctx;
};

/** Les formats de la langue en cours : nombres, durées, dates. */
export const useFormat = () => {
    const locale = INTL_LOCALE[useLocale()] ?? "en-US";
    const n = (x: number) => formatNumber(x, locale);
    const date = (iso: string | number, withTime = true) =>
        new Date(iso).toLocaleString(locale, {
            day: "numeric",
            month: "short",
            year: "numeric",
            ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
        });
    /** `x` en pour cent (12.5 → « 12,5 % » en français). */
    const pct = (x: number) =>
        formatNumber(x / 100, locale, {
            style: "percent",
            maximumFractionDigits: x < 1 ? 2 : 1,
        });
    /** Une somme, donnée en centimes : 1250 donne « 12.50 » (séparateur
        décimal de la langue). Une somme ronde s'écrit
        sans décimales (2000 donne « 20 ») : ce sont des pièces de jeu, et
        « 20.00 » se lisait comme un prix en vrai argent. */
    const m = (cents: number) =>
        formatNumber(cents / 100, locale, {
            minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
            maximumFractionDigits: 2,
        });
    return { locale, n, m, date, pct };
};

/** Le texte d'un refus des règles : la clé du message (« api.notEnoughBalance »),
    traduite avec messages/game.<langue>.json. */
export const useApiText = () => {
    const t = useTranslations();
    return (message: string) =>
        /^api\.[\w.]+$/.test(message) && t.has(message) ? t(message) : message;
};
