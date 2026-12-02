"use client";

import B from "@/lib/game/boxes.js";
import type { BoxAction, BoxView } from "@/lib/game/engine";
import { loadLocal, playLocal, type LocalProfile } from "./local";

/* Le pont entre les vues et la partie. Il n'y a ni serveur ni compte : la
 * partie vit sur l'appareil (local.ts) et se joue avec les règles
 * (src/lib/game/engine.ts). Une action refusée par les règles (pas assez de
 * pièces, boîte déjà ouverte dans un autre onglet) remonte comme une
 * ApiError dont le message est la clé du texte (« api.notEnoughBalance ») :
 * l'appli la traduit (useApiText, context.tsx) et l'affiche. */

export class ApiError extends Error {
    /** Le genre de refus, comme un statut HTTP : 409 quand l'état a changé
        entre-temps (l'appli se recharge), 400 ou 402 sinon. */
    status: number;
    code?: string;
    constructor(message: string, status: number, code?: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
    }
}

export type AppState = BoxView & {
    avatar: string | null;
    /** Le pseudo et la date d'arrivée, gardés avec la partie. */
    local: LocalProfile;
};
export type Prog = AppState["prog"];

export type OpenResult = {
    box: string;
    item: string;
    rarity: string;
    series: string;
    isNew: boolean;
    count: number;
    xp: number;
    levels: { level: number; box: string }[];
    seriesDone: boolean;
};

export type { BoxAction };

export const getState = () => loadLocal();

export const play = async <R = Record<string, unknown>>(
    body: BoxAction
): Promise<{ result: R; state: AppState | BoxView }> => {
    try {
        const out = playLocal(body);
        return { result: out.result as R, state: out.state };
    } catch (e) {
        if (e instanceof B.BoxError)
            throw new ApiError(e.code, e.status, e.code);
        throw e;
    }
};
