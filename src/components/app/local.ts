"use client";

import "./rename";
import B from "@/lib/game/boxes.js";
import {
    play as playGame,
    view,
    type BoxAction,
    type Game,
    type Prog,
} from "@/lib/game/engine";
import type { AppState } from "./api";

/* La partie gardée sur l'appareil (Holo Worlds sans compte, LOCAL dans
 * src/lib/free.ts).
 *
 * Tout tient dans une seule entrée du localStorage : le solde, la
 * progression, le pseudo, l'avatar, la date d'arrivée et les dernières
 * lignes d'historique. Chaque action relit la sauvegarde, joue sur une
 * copie avec le moteur (src/lib/game/engine.ts) et n'écrit qu'une fois
 * l'action acceptée : un refus (pas assez de pièces…) ne laisse aucune
 * trace. Le localStorage est synchrone, deux actions ne peuvent pas se
 * croiser dans un même onglet ; un autre onglet est prévenu par
 * l'événement `storage` (App.tsx recharge l'état).
 *
 * Dans l'app mobile (Capacitor, plus tard), la même sauvegarde vivra dans
 * la WebView, et la copie de secours passera par Game Center et Google
 * Play Games. */

const KEY = "holoworlds:save";
/** L'historique garde les 300 dernières lignes : assez pour s'y retrouver. */
const LOG_MAX = 300;
const SAVE_VERSION = 1;

export type HistoryEntry = {
    roundId: string;
    kind: "bet" | "credit";
    game: string;
    stake: number;
    payout: number;
    net: number;
    balanceAfter: number;
    label: string;
    createdAt: string;
};

type Save = {
    v: typeof SAVE_VERSION;
    balance: number;
    prog: Prog;
    /** Le pseudo choisi, ou null (l'interface affiche « Joueur »). */
    name: string | null;
    /** L'objet choisi en avatar, ou null (l'icône dessinée). */
    avatar: string | null;
    createdAt: string;
    log: HistoryEntry[];
};

/** Le profil sans compte, ajouté à l'état que lisent les vues. */
export type LocalProfile = { name: string | null; createdAt: string };

const fresh = (now = Date.now()): Save => ({
    v: SAVE_VERSION,
    balance: B.START.coins,
    prog: B.create(now),
    name: null,
    avatar: null,
    createdAt: new Date(now).toISOString(),
    log: [],
});

/* Une progression écrite par une version plus ancienne des règles est
   complétée par B.load ; une progression d'un autre jeu (le casino, avant
   le 24 novembre 2026) repart à neuf, comme sur le serveur. */
const progOf = (saved: unknown): Prog =>
    B.isCurrent(saved) ? (B.load(saved) as Prog) : B.create();

const readSave = (): Save | null => {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    try {
        const d = JSON.parse(raw) as Partial<Save>;
        if (d?.v !== SAVE_VERSION || typeof d.balance !== "number")
            throw new Error("bad save");
        return {
            v: SAVE_VERSION,
            balance: d.balance,
            prog: progOf(d.prog),
            name: typeof d.name === "string" ? d.name : null,
            avatar: typeof d.avatar === "string" ? d.avatar : null,
            createdAt: d.createdAt ?? new Date().toISOString(),
            log: Array.isArray(d.log) ? d.log : [],
        };
    } catch {
        /* Une sauvegarde illisible n'est jamais effacée sans copie : elle
           part de côté, une partie neuve commence. */
        localStorage.setItem(`${KEY}:broken:${Date.now()}`, raw);
        return null;
    }
};

const writeSave = (s: Save) => localStorage.setItem(KEY, JSON.stringify(s));

const stateOf = (s: Save, now = Date.now()): AppState => ({
    ...view(s, now),
    // L'avatar ne s'affiche que tant que l'objet est dans la collection.
    avatar: s.avatar && (s.prog.inv[s.avatar] || 0) > 0 ? s.avatar : null,
    local: { name: s.name, createdAt: s.createdAt },
});

/** L'état de la partie, créée au premier lancement. */
export const loadLocal = async (): Promise<AppState> => {
    let save = readSave();
    if (!save) {
        save = fresh();
        // Un autre onglet a pu commencer pendant l'attente : on garde la sienne.
        const other = readSave();
        if (other) save = other;
        else writeSave(save);
    }
    return stateOf(save);
};

/** Joue une action ; lève la B.BoxError des règles si elle est refusée. */
export const playLocal = (input: BoxAction) => {
    const save = readSave() ?? fresh();
    const now = Date.now();
    const game: Game = {
        balance: save.balance,
        prog: structuredClone(save.prog),
    };
    const { result, entry } = playGame(game, input, now);
    save.balance = game.balance;
    save.prog = game.prog;
    if (entry) {
        save.log = [
            {
                ...entry,
                roundId: `${now}-${Math.random().toString(36).slice(2, 8)}`,
                net: entry.payout - entry.stake,
                balanceAfter: game.balance,
                createdAt: new Date(now).toISOString(),
            },
            ...save.log,
        ].slice(0, LOG_MAX);
    }
    writeSave(save);
    // L'état complet : l'avatar peut changer (objet échangé, par exemple).
    return { result, state: stateOf(save, now) };
};

/** Change le pseudo et/ou l'avatar ; renvoie l'état complet. */
export const setLocalProfile = (p: {
    name?: string | null;
    avatar?: string | null;
}): AppState => {
    const save = readSave() ?? fresh();
    if (p.name !== undefined) {
        const name = (p.name ?? "").trim().slice(0, 20);
        save.name = name || null;
    }
    if (p.avatar !== undefined) {
        save.avatar =
            p.avatar && B.ITEM_BY_ID[p.avatar] && save.prog.inv[p.avatar]
                ? p.avatar
                : null;
    }
    writeSave(save);
    return stateOf(save);
};

/** Une page de l'historique, du plus récent au plus ancien. */
export const localHistory = (cursor: string | null, limit = 30) => {
    const log = readSave()?.log ?? [];
    const from = Math.max(0, Number(cursor) || 0);
    const entries = log.slice(from, from + limit);
    const next = from + limit;
    return { entries, cursor: next < log.length ? String(next) : null };
};

/** La clé de la sauvegarde, pour reconnaître l'événement `storage`. */
export const SAVE_KEY = KEY;

/* ---------- Copie de secours ----------

   La partie vit dans le stockage du navigateur ou de l'app : désinstaller
   l'app, changer de téléphone ou vider le navigateur l'efface. En attendant
   une vraie sauvegarde en ligne (Game Center, Play Jeux), le joueur peut
   emporter sa partie sous forme d'un code à copier, et la restaurer
   ailleurs. Le code est la sauvegarde elle-même (sans l'historique), en
   base64 : rien n'est envoyé nulle part. */

const CODE_PREFIX = "HOLO1.";

const toB64 = (text: string) => {
    let bin = "";
    for (const byte of new TextEncoder().encode(text))
        bin += String.fromCharCode(byte);
    return btoa(bin);
};
const fromB64 = (b64: string) =>
    new TextDecoder().decode(
        Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0))
    );

/** Le code de la partie en cours, à copier et à garder. */
export const exportSave = (): string => {
    const save = readSave() ?? fresh();
    return CODE_PREFIX + toB64(JSON.stringify({ ...save, log: [] }));
};

/** Remplace la partie par celle d'un code. Renvoie faux si le code n'est pas
    lisible (rien n'est alors touché). La partie remplacée est mise de côté,
    jamais effacée. */
export const importSave = (code: string): boolean => {
    const text = code.trim();
    if (!text.startsWith(CODE_PREFIX)) return false;
    let d: Partial<Save>;
    try {
        d = JSON.parse(
            fromB64(text.slice(CODE_PREFIX.length))
        ) as Partial<Save>;
    } catch {
        return false;
    }
    if (
        d?.v !== SAVE_VERSION ||
        typeof d.balance !== "number" ||
        !Number.isFinite(d.balance) ||
        d.balance < 0 ||
        !B.isCurrent(d.prog)
    )
        return false;
    const before = localStorage.getItem(KEY);
    if (before)
        localStorage.setItem(`${KEY}:before-restore:${Date.now()}`, before);
    writeSave({
        v: SAVE_VERSION,
        balance: Math.floor(d.balance),
        prog: progOf(d.prog),
        name: typeof d.name === "string" ? d.name.slice(0, 40) : null,
        avatar: typeof d.avatar === "string" ? d.avatar : null,
        createdAt:
            typeof d.createdAt === "string"
                ? d.createdAt
                : new Date().toISOString(),
        log: [],
    });
    return true;
};
