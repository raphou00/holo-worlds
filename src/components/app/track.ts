"use client";

/* La mesure d'audience : l'endroit unique où un outil de mesure se branche.
 *
 * Aujourd'hui rien n'est envoyé nulle part : les événements du jeu passent
 * par `track()`, qui les donne aux fonctions inscrites par `onTrack()`, et
 * il n'y en a aucune. Le jour où un outil est choisi (voir docs/APP.md),
 * il s'inscrit ici, une fois, et reçoit tout : aucune vue à retoucher.
 *
 * Les événements disent ce qui se passe dans le jeu, jamais qui joue : pas
 * de pseudo, pas d'identifiant. En développement, les 50 derniers se lisent
 * dans `window.__holoworlds` pour vérifier qu'ils partent bien. */

export type TrackEvent =
    | "app_open"
    | "help_done"
    | "game_start"
    | "game_end"
    | "box_opened"
    | "mission_claimed"
    | "season_claimed";

type Props = Record<string, string | number | boolean>;
type Sink = (event: TrackEvent, props: Props) => void;

const sinks: Sink[] = [];

/** Inscrit un outil de mesure. */
export const onTrack = (sink: Sink) => {
    sinks.push(sink);
};

export const track = (event: TrackEvent, props: Props = {}) => {
    if (typeof window === "undefined") return;
    if (process.env.NODE_ENV !== "production") {
        const w = window as unknown as {
            __holoworlds?: { event: TrackEvent; props: Props; at: number }[];
        };
        w.__holoworlds = [
            ...(w.__holoworlds ?? []).slice(-49),
            { event, props, at: Date.now() },
        ];
    }
    for (const sink of sinks) {
        try {
            sink(event, props);
        } catch {
            // Un outil de mesure en panne ne doit jamais gêner le jeu.
        }
    }
};
