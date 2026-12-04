"use client";

import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type CSSProperties,
    type PointerEvent as ReactPointerEvent,
} from "react";
import { useTranslations } from "next-intl";
import C from "@/lib/game/cascade.js";
import { art } from "@/lib/art";
import { ApiError, play } from "./api";
import { useApiText, useApp, useFormat } from "./context";
import { GameIcon } from "./GameIcons";
import { Icon } from "./icons";
import { sfx, vibrate } from "./sound";
import { track } from "./track";
import { Modal } from "./ui";
import { SITE_URL } from "@/lib/site";
import { shareNative } from "./native";

/* Cascade, le jeu du plateau (règles : src/lib/game/cascade.js).
 *
 * Les règles jouent : on leur envoie l'échange voulu (deux cases voisines),
 * elles renvoient les étapes du coup (le groupe se montre, fusionne, tout
 * tombe, la pomme dorée lance le bonus…) et l'état complet après coup. Cette
 * vue rejoue les étapes à l'écran, à un rythme lisible, puis seulement
 * remplace l'état.
 *
 * Une seule monnaie : l'XP, qui remplit la barre du niveau au-dessus du
 * cadre. Pas de pièces, pas d'objets, pas de clé.
 *
 * L'écran garde les mêmes règles pour une chose qui ne décide de rien :
 * refuser tout de suite un échange qui ne forme aucun groupe (il ne coûte
 * rien). L'indice, lui, coûte une ampoule (le bouton sous le plateau).
 *
 * On joue en touchant deux cases voisines l'une après l'autre, ou en glissant
 * une case vers sa voisine. */

type Cell = number | null;
/** Ce qu'une case allumée paie quand la pomme dorée lance le bonus. */
type Prize = { i: number; level: number; xp: number };
type Step =
    | { t: "swap"; a: number; b: number }
    | { t: "link"; cells: number[]; chain: number }
    | {
          t: "boom";
          cells: number[];
          lit: number[];
          broke: number[];
          /** Les cases emportées par un bonus, les bonus déclenchés, ceux qui naissent. */
          blast: number[];
          /** `cells` : ce que le bonus touche (les rayons du fruit du dragon). */
          fired: { i: number; kind: number; cells?: number[] }[];
          made: { i: number; kind: number }[];
          /** L'XP de cette vague et le total. */
          gain: number;
          score: number;
          /** Où en est l'objectif (fruits récoltés, caisses cassées, cages ouvertes). */
          done: number;
      }
    | {
          t: "fall";
          board: Cell[];
          cage: number[];
          drop: number[];
      }
    | { t: "extra"; moves: number }
    /** Le plateau bloqué a été mélangé (ou ses obstacles ouverts). */
    | { t: "shuffle"; board: Cell[]; cage?: number[] }
    /** La pomme dorée lance le bonus : chaque case allumée paie de l'XP. */
    | { t: "bonus"; prizes: Prize[]; gain: number; score: number }
    /** Niveau réussi : les coups restants deviennent de l'XP. */
    | { t: "left"; left: number; gain: number; score: number }
    | { t: "end"; reason: "won" | "moves" | "daily" };
type GoalKind = "xp" | "fruit" | "crates" | "cages";
type Goal = { kind: GoalKind; type: number | null };
type Game = {
    level: number;
    /** Le monde (les objets du plateau) ; absent des parties d'avant les mondes. */
    world?: number;
    /** Le défi du jour : sa date, sinon null. */
    daily?: string | null;
    hard: boolean;
    goal: Goal;
    target: number;
    done: number;
    starsAt: number[];
    stars: number;
    board: Cell[];
    cage: number[];
    lit: number[];
    moves: number;
    score: number;
    turns: number;
    over: boolean;
    reason: null | "won" | "moves" | "daily";
    left: number;
};
type Stats = { games: number; best: number; won: number };
type Shown = {
    board: Cell[];
    cage: number[];
    lit: number[];
    moves: number;
    score: number;
    done: number;
    fx: Record<number, string>;
    drop: number[] | null;
    prizes: Record<number, Prize>;
    /** Le bonus paie : les cases éteintes s'assombrissent. */
    focus: boolean;
};

/* Le rythme : assez lent pour voir le groupe se former, exploser, tomber. */
const SPEED = {
    swap: 260,
    link: 520,
    boom: 450,
    fall: 460,
    /* Le bonus : le temps entre deux cases qui paient, puis celui de lire. */
    reveal: 190,
    show: 900,
    /* La fin du bonus : l'XP monte vers la barre, puis les cases reprennent
       leur place une à une. */
    collect: 520,
    settle: 650,
    /* Le fruit du dragon : il se charge, puis un rayon par fruit. */
    charge: 320,
    beam: 55,
    beamLife: 420,
    extra: 600,
    nope: 320,
    /* L'entrée du plateau en début de partie : toutes les cases tombent du
       haut d'un coup, la ligne du bas d'abord, chaque ligne `introRow` ms
       après la précédente (et chaque colonne `introCol` ms), en `introFall`
       ms chacune. */
    introRow: 70,
    introCol: 14,
    introFall: 560,
};
const INTRO_MS =
    (C.H - 1) * SPEED.introRow +
    (C.W - 1) * SPEED.introCol +
    SPEED.introFall +
    60;
/** Les étoiles que vaut cette XP : une pour le niveau réussi, les autres aux seuils. */
const starsFor = (score: number, at: number[]) =>
    1 + at.filter((x) => score >= x).length;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Sym = { image: string; tint: string };
type SpecialKey = "basket" | "dragon" | "gold";
/** Un monde (content/cascade.js, WORLDS) : sa série, ses six objets de
    plateau et les images de ses trois bonus (les plus rares de la série). */
type World = {
    id: string;
    symbols: Sym[];
    specials: Record<SpecialKey, string>;
};
/** Le monde de rang `w` : les fruits d'abord, puis les bonbons, l'océan…
    les 20 séries de la collection, et on recommence. */
const worldArt = (w: number): World => {
    const list = C.WORLDS.list as World[];
    return list[((w % list.length) + list.length) % list.length];
};
/** L'identifiant de l'objet d'une image (« kids/castle.webp » → castle). */
const itemOf = (image: string) =>
    image.replace(/^.*\//, "").replace(/\.webp$/, "");
/** Le monde d'une partie (celles d'avant les mondes : d'après leur niveau). */
const worldOfGame = (g: Game) => g.world ?? C.worldOf(g.level).index;

/* Les mots qui saluent un beau coup, au milieu du plateau : une chaîne de
   vagues, un gros groupe. Le rang monte avec la beauté du coup (0 à 3). */
const praiseRank = (chain: number, size: number) => {
    const r = chain - 1 + (size >= 6 ? 1 : 0) + (size >= 8 ? 1 : 0);
    return r >= 1 ? Math.min(3, r - 1) : -1;
};

const fromGame = (g: Game): Shown => ({
    board: g.board.slice(),
    cage: g.cage.slice(),
    lit: g.lit.slice(),
    moves: g.moves,
    score: g.score,
    done: g.done,
    fx: {},
    drop: null,
    prizes: {},
    focus: false,
});

/** Le rôle d'un bonus sur le plateau. Son image vient du monde : pour les
    fruits, la version holographique (content/holo-art.json) ; ailleurs,
    l'objet de la collection, avec le reflet holographique posé dessus. */
const SPECIAL_KEY: Record<number, SpecialKey> = {
    [C.PANIER]: "basket",
    [C.DRAGON]: "dragon",
    [C.POMME]: "gold",
};

export default function Cascade({
    onHome,
    autoStart = false,
}: {
    onHome?: () => void;
    /** Lancer une partie tout de suite s'il n'y en a aucune (page /play :
        on vient de toucher « Jouer » dans le lobby, pas besoin d'un second
        bouton). Une partie finie garde son résumé. */
    autoStart?: boolean;
}) {
    const t = useTranslations("app.cascade");
    const { state, act, setView, toast, reload } = useApp();
    const apiText = useApiText();
    const { n } = useFormat();
    const tc = useTranslations("content");
    const prog = state.prog as unknown as {
        cascade?: Game;
        cascadeStats?: Stats;
    };
    const game = C.isGame(prog.cascade) ? (prog.cascade as Game) : null;
    /* Les objets du plateau : ceux du monde de la partie, sinon ceux du
       niveau qui attend. */
    const world = worldArt(game ? worldOfGame(game) : state.cz.world);
    const syms = world.symbols;
    /* Le fond du monde joué (art/worlds/play-<monde>.webp, uiArtSlots.ts) :
       royaume.css le lit dans --art-play-world, avec le fond commun en
       secours tant que l'image n'existe pas. */
    useEffect(() => {
        const root = document.documentElement.style;
        root.setProperty(
            "--art-play-world",
            `var(--art-play-${world.id}, var(--art-play))`
        );
        return () => {
            root.removeProperty("--art-play-world");
        };
    }, [world.id]);
    const stats = prog.cascadeStats ?? { games: 0, best: 0, won: 0 };
    /* Le mode d'emploi : montré tout seul avant la toute première partie,
       puis à la demande (le « ? » sous le plateau). */
    const [help, setHelp] = useState(false);
    useEffect(() => {
        if (stats.games > 0 || seenHelp()) return;
        const id = window.setTimeout(() => setHelp(true), 400);
        return () => window.clearTimeout(id);
        // Une seule fois, au montage.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const closeHelp = () => {
        if (!seenHelp()) track("help_done");
        markHelp();
        setHelp(false);
    };

    /* Pendant un tour, l'écran montre `shown` (les étapes une à une) ; le
       reste du temps, la partie telle que le serveur l'a écrite. */
    const [shown, setShown] = useState<Shown | null>(null);
    const [busy, setBusy] = useState(false);
    const [sel, setSel] = useState<number | null>(null);
    const [hint, setHint] = useState<[number, number] | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [flash, setFlash] = useState<{ text: string; key: number } | null>(
        null
    );
    /* Le mot qui salue un beau coup (« Super ! »), au milieu du plateau. */
    const [praise, setPraise] = useState<{
        rank: number;
        key: number;
    } | null>(null);
    const [gen, setGen] = useState(0);
    /* Une nouvelle partie part d'un plateau vide (pas le score de la
       précédente), puis toutes les cases tombent d'un coup (intro). */
    const [starting, setStarting] = useState(
        () =>
            autoStart &&
            !(C.isGame(prog.cascade) && !(prog.cascade as Game).over)
    );
    const [introWanted, setIntroWanted] = useState(true);
    const [intro, setIntro] = useState(false);
    /* La fin du bonus : l'XP quitte les cases en montant vers la barre. */
    const [collect, setCollect] = useState(false);
    const flashes = useRef(0);
    const view: Shown | null = shown ?? (game ? fromGame(game) : null);
    const live = !!game && !game.over;

    const patch = (p: Partial<Shown>) =>
        setShown((s) => (s ? { ...s, ...p } : s));

    const cz = state.cz;
    const boardKey = game ? game.board.join(",") : "";
    const boardRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const { reduced } = useApp();

    /* L'indice : il coûte une ampoule. Les deux cases du meilleur échange se
       mettent à battre. Sans ampoule, ou pendant qu'un coup se joue, le
       bouton est éteint. */
    const askHint = async () => {
        if (!live || busy || cz.bulbs < 1) return;
        sfx.tap();
        const r = await act<{ move: [number, number] }>({
            action: "cascade-hint",
        });
        if (r) {
            sfx.hint();
            setHint(r.move);
            setInfo(t("hint"));
        }
    };

    /* L'XP s'envole du groupe vers la barre : des pastilles à la
       couleur des fruits partent de leurs cases et filent vers la jauge. */
    const fly = (cells: number[], colors: string[]) => {
        const bar = barRef.current?.getBoundingClientRect();
        const board = boardRef.current;
        if (reduced || !bar || !board) return;
        cells.slice(0, 12).forEach((cell, n) => {
            const from = board.children[cell]?.getBoundingClientRect();
            if (!from) return;
            const dot = document.createElement("i");
            dot.className = "cz-fly";
            dot.style.background = colors[n] ?? "#ffd23f";
            dot.style.left = `${from.left + from.width / 2}px`;
            dot.style.top = `${from.top + from.height / 2}px`;
            document.body.append(dot);
            const dx =
                bar.left + bar.width * 0.5 - (from.left + from.width / 2);
            const dy = bar.top + bar.height / 2 - (from.top + from.height / 2);
            dot.animate(
                [
                    { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
                    {
                        transform: `translate(calc(-50% + ${dx * 0.4}px), calc(-50% + ${dy * 0.75}px)) scale(1.25)`,
                        opacity: 1,
                        offset: 0.5,
                    },
                    {
                        transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.5)`,
                        opacity: 0.4,
                    },
                ],
                {
                    duration: 560,
                    delay: n * 28,
                    easing: "cubic-bezier(0.45, 0, 0.3, 1)",
                    fill: "backwards",
                }
            ).onfinish = () => dot.remove();
        });
    };

    /* L'XP gagnée saute au milieu du groupe (« +120 ») puis s'envole : on
       voit tout de suite ce que le coup a rapporté, là où on regarde. */
    const popXp = (cells: number[], gain: number, big = false) => {
        const board = boardRef.current;
        if (reduced || !board || !cells.length || gain <= 0) return;
        let x = 0,
            y = 0,
            k = 0;
        for (const cell of cells) {
            const r = board.children[cell]?.getBoundingClientRect();
            if (!r) continue;
            x += r.left + r.width / 2;
            y += r.top + r.height / 2;
            k += 1;
        }
        if (!k) return;
        const el = document.createElement("b");
        el.className = `cz-pop-xp ${big ? "is-big" : ""}`;
        el.textContent = `+${n(gain)}`;
        el.style.left = `${x / k}px`;
        el.style.top = `${y / k}px`;
        document.body.append(el);
        el.animate(
            [
                { transform: "translate(-50%, -30%) scale(0.3)", opacity: 0 },
                {
                    transform: "translate(-50%, -80%) scale(1.15)",
                    opacity: 1,
                    offset: 0.25,
                },
                {
                    transform: "translate(-50%, -110%) scale(1)",
                    opacity: 1,
                    offset: 0.7,
                },
                { transform: "translate(-50%, -170%) scale(0.9)", opacity: 0 },
            ],
            { duration: 900, easing: "ease-out", fill: "both" }
        ).onfinish = () => el.remove();
    };

    /* Le plateau tremble quand un bonus explose : un peu pour le panier,
       davantage pour le fruit du dragon et la pomme dorée. */
    const shake = (power: number) => {
        const wrap = boardRef.current;
        if (reduced || !wrap) return;
        const p = power;
        wrap.animate(
            [
                { transform: "translate(0, 0)" },
                {
                    transform: `translate(${-p}px, ${p * 0.5}px) rotate(-0.4deg)`,
                },
                {
                    transform: `translate(${p}px, ${-p * 0.4}px) rotate(0.4deg)`,
                },
                { transform: `translate(${-p * 0.6}px, ${p * 0.3}px)` },
                { transform: `translate(${p * 0.3}px, 0)` },
                { transform: "translate(0, 0)" },
            ],
            { duration: 380, easing: "ease-out" }
        );
    };

    /* Les rayons du fruit du dragon : un trait de lumière part de lui vers
       chaque fruit qu'il emporte, l'un après l'autre, comme les lignes
       gagnantes d'une machine à sous. Chaque rayon a son « piou ». */
    const beams = async (from: number, targets: number[]) => {
        const board = boardRef.current;
        const a = board?.children[from]?.getBoundingClientRect();
        if (!board || !a || !targets.length) return;
        sfx.dragon();
        vibrate(18);
        if (reduced) return;
        await wait(SPEED.charge);
        const ax = a.left + a.width / 2,
            ay = a.top + a.height / 2;
        targets.forEach((cell, n) => {
            const b = board.children[cell]?.getBoundingClientRect();
            if (!b) return;
            const dx = b.left + b.width / 2 - ax,
                dy = b.top + b.height / 2 - ay;
            const line = document.createElement("i");
            line.className = "cz-beam";
            line.style.left = `${ax}px`;
            line.style.top = `${ay}px`;
            line.style.width = `${Math.hypot(dx, dy)}px`;
            line.style.rotate = `${Math.atan2(dy, dx)}rad`;
            const spark = document.createElement("i");
            spark.className = "cz-beam-hit";
            spark.style.left = `${ax + dx}px`;
            spark.style.top = `${ay + dy}px`;
            const delay = n * SPEED.beam;
            window.setTimeout(() => sfx.zap(n), delay);
            document.body.append(line, spark);
            line.animate(
                [
                    { transform: "scaleX(0)", opacity: 1 },
                    { transform: "scaleX(1)", opacity: 1, offset: 0.35 },
                    { transform: "scaleX(1)", opacity: 1, offset: 0.7 },
                    { transform: "scaleX(1)", opacity: 0 },
                ],
                { duration: SPEED.beamLife, delay, fill: "both" }
            ).onfinish = () => line.remove();
            spark.animate(
                [
                    { transform: "translate(-50%, -50%) scale(0)", opacity: 0 },
                    {
                        transform: "translate(-50%, -50%) scale(1.3)",
                        opacity: 1,
                        offset: 0.5,
                    },
                    {
                        transform: "translate(-50%, -50%) scale(0.6)",
                        opacity: 0,
                    },
                ],
                {
                    duration: SPEED.beamLife,
                    delay: delay + SPEED.beamLife * 0.3,
                    fill: "both",
                }
            ).onfinish = () => spark.remove();
        });
        await wait((targets.length - 1) * SPEED.beam + SPEED.beamLife * 0.75);
    };

    /* `level` : rejouer un niveau déjà réussi, pour ses étoiles ; sinon le
       niveau où on en est. "daily" : un nouvel essai du défi du jour (le même
       plateau, les mêmes chutes). */
    const start = async (level?: number | "daily") => {
        sfx.tap();
        setInfo(null);
        setShown(null);
        setStarting(true);
        const r = await act(
            level === "daily"
                ? { action: "daily-start" }
                : { action: "cascade-start", ...(level ? { level } : {}) }
        );
        if (r) track("game_start");
        if (r) setIntroWanted(true);
        else setStarting(false);
    };

    /* L'entrée du plateau : à l'arrivée sur /play avec une partie en cours,
       et à chaque nouvelle partie, une fois le nouveau plateau arrivé. Les
       touchers attendent la fin (busy). */
    useEffect(() => {
        if (!introWanted || !live || !game) return;
        if (busy) return;
        const g = game;
        const id = window.setTimeout(() => {
            setIntroWanted(false);
            setStarting(false);
            setGen((x) => x + 1);
            setIntro(true);
            setBusy(true);
            setShown({ ...fromGame(g), drop: Array(C.N).fill(C.H) });
            // Le premier plop quand la ligne du bas touche le fond.
            sfx.drop(
                C.H,
                SPEED.introRow / 1000,
                (SPEED.introFall * 0.55) / 1000
            );
            vibrate([6, 60, 6, 60, 6]);
            window.setTimeout(() => {
                setShown(null);
                setIntro(false);
                setBusy(false);
            }, INTRO_MS);
        }, 0);
        return () => window.clearTimeout(id);
        // boardKey : le nouveau plateau est arrivé.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [introWanted, live, boardKey]);

    /* Une partie finie ne garde pas son résumé quand on revient par
       « Jouer » : une nouvelle partie démarre aussitôt. */
    const auto = useRef(autoStart);
    useEffect(() => {
        if (!auto.current || (game && !game.over)) return;
        // Au tour suivant, pas dans l'effet lui-même : start() change
        // l'état, ce qui relancerait un rendu en plein montage. Le drapeau
        // ne tombe qu'au vrai départ (le mode strict monte deux fois).
        const id = window.setTimeout(() => {
            auto.current = false;
            void start();
        }, 0);
        return () => window.clearTimeout(id);
        // Une seule fois, au montage.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* Joue les étapes renvoyées par le serveur, une à une. */
    const animate = async (steps: Step[], from: Shown) => {
        // Le plateau tel qu'il est avant chaque étape : la couleur des éclats.
        let cur = from.board.slice();
        // L'enchaînement en cours : le son des cases qui s'effacent s'y accorde.
        let chain = 1;
        for (const s of steps) {
            switch (s.t) {
                case "swap":
                    break;
                case "link": {
                    const fx: Record<number, string> = {};
                    s.cells.forEach((i) => (fx[i] = "link"));
                    patch({ fx });
                    if (s.chain >= 2) setInfo(t("chain", { n: s.chain }));
                    chain = s.chain;
                    sfx.merge(s.chain);
                    const rank = praiseRank(s.chain, s.cells.length);
                    if (rank >= 0) {
                        flashes.current += 1;
                        setPraise({ rank, key: flashes.current });
                        window.setTimeout(() => sfx.praise(rank), 120);
                        vibrate(rank >= 2 ? [8, 30, 12] : 8);
                    }
                    await wait(SPEED.link);
                    break;
                }
                case "boom": {
                    // Le fruit du dragon tire d'abord ses rayons : on voit
                    // ce qu'il va emporter avant que ça disparaisse.
                    for (const f of s.fired)
                        if (f.kind === C.DRAGON && f.cells?.length) {
                            patch({ fx: { [f.i]: "charge" } });
                            await beams(f.i, f.cells);
                        }
                    const fx: Record<number, string> = {};
                    s.cells.forEach((i) => (fx[i] = "boom"));
                    // Les obstacles libérés : la cage s'ouvre tout de suite,
                    // la caisse éclate et la chute la remplace.
                    s.broke.forEach((i) => (fx[i] = "crack"));
                    // Un bonus déclenché éclate plus fort ; celui qui naît
                    // prend la place de sa case tout de suite.
                    s.fired.forEach((f) => (fx[f.i] = "blast"));
                    s.made.forEach((m) => (fx[m.i] = "made"));
                    const before = cur;
                    setShown((v) => {
                        if (!v) return v;
                        const cage = v.cage.slice();
                        s.broke.forEach((i) => (cage[i] = 0));
                        const board = v.board.slice();
                        s.made.forEach((m) => (board[m.i] = m.kind));
                        return {
                            ...v,
                            board,
                            cage,
                            fx,
                            lit: s.lit,
                            score: s.score,
                            done: s.done,
                        };
                    });
                    /* Ce qui file vers la barre, c'est ce qui la remplit :
                       toute l'XP, ou seulement les fruits demandés, les
                       caisses cassées, les cages ouvertes. */
                    const kind = game?.goal.kind ?? "xp";
                    const counted =
                        kind === "fruit"
                            ? [...s.cells, ...s.made.map((m) => m.i)].filter(
                                  (i) => before[i] === game?.goal.type
                              )
                            : kind === "crates"
                              ? s.broke.filter((i) => before[i] === C.CAISSE)
                              : kind === "cages"
                                ? s.broke.filter((i) => before[i] !== C.CAISSE)
                                : s.cells;
                    fly(
                        counted,
                        counted.map((i) =>
                            kind === "crates"
                                ? "#c98a3c"
                                : kind === "cages"
                                  ? "#ffd84a"
                                  : (syms[before[i] as number]?.tint ??
                                    "#ffd23f")
                        )
                    );
                    if (kind !== "xp" && counted.length) sfx.pick();
                    popXp(
                        s.cells.length ? s.cells : s.broke,
                        s.gain,
                        chain >= 2 || s.cells.length >= 7
                    );
                    const special = s.fired[0] ?? s.made[0];
                    if (special) {
                        const key = SPECIAL_KEY[special.kind];
                        /* Les fruits ont leurs phrases (le panier, le fruit
                           du dragon, la pomme dorée) ; les autres mondes
                           nomment l'objet qui joue ce rôle. Le nom n'est
                           cherché que pour eux : les bonus des fruits sont
                           des dessins (cascade/special-*.webp), sans nom
                           dans content.items. */
                        flashes.current += 1;
                        setFlash({
                            text:
                                world.id === "fruits"
                                    ? t(
                                          s.fired.length
                                              ? `fired.${key}`
                                              : `made.${key}`
                                      )
                                    : t(
                                          s.fired.length
                                              ? `firedItem.${key}`
                                              : "madeItem",
                                          {
                                              item: tc(
                                                  `items.${itemOf(world.specials[key])}`
                                              ),
                                          }
                                      ),
                            key: flashes.current,
                        });
                        if (!s.fired.length) sfx.born();
                        else {
                            // À chaque bonus son bruit.
                            const kinds = new Set(s.fired.map((f) => f.kind));
                            if (kinds.has(C.PANIER)) sfx.boom();
                            if (kinds.has(C.DRAGON)) sfx.burst();
                            if (kinds.has(C.POMME)) sfx.gold();
                            shake(
                                kinds.has(C.DRAGON) || kinds.has(C.POMME)
                                    ? 7
                                    : 5
                            );
                            vibrate([20, 30, 30]);
                        }
                    }
                    // Une caisse craque, une cage tinte.
                    if (s.broke.some((i) => cur[i] === C.CAISSE)) sfx.crack();
                    if (s.broke.some((i) => cur[i] !== C.CAISSE)) sfx.cage();
                    sfx.clear(chain);
                    vibrate(12);
                    await wait(SPEED.boom);
                    break;
                }
                case "fall":
                    cur = s.board.slice();
                    setGen((g) => g + 1);
                    patch({
                        board: s.board,
                        cage: s.cage,
                        drop: s.drop,
                        fx: {},
                    });
                    await wait(SPEED.fall);
                    patch({ drop: null });
                    break;
                case "shuffle":
                    cur = s.board.slice();
                    setGen((g) => g + 1);
                    patch({
                        board: s.board,
                        fx: {},
                        ...(s.cage ? { cage: s.cage } : {}),
                    });
                    setInfo(t("shuffled"));
                    sfx.shuffle();
                    await wait(SPEED.extra);
                    break;
                case "extra":
                    patch({ moves: s.moves });
                    flashes.current += 1;
                    setFlash({ text: t("extra"), key: flashes.current });
                    sfx.extra();
                    await wait(SPEED.extra);
                    break;
                case "bonus": {
                    /* La pomme dorée a lancé le bonus : les cases éteintes
                       s'assombrissent, chaque case allumée montre l'XP
                       qu'elle paie, les éclats filent vers la barre, puis les
                       lumières s'éteignent. Sans case allumée, un mot suffit. */
                    if (!s.prizes.length) {
                        setInfo(t("nothingLit"));
                        await wait(SPEED.extra);
                        break;
                    }
                    flashes.current += 1;
                    setFlash({
                        text: t("bonusFlash", { xp: n(s.gain) }),
                        key: flashes.current,
                    });
                    vibrate([10, 40, 10, 40, 20]);
                    patch({ focus: true });
                    await wait(SPEED.extra);
                    /* Les cases paient une à une, les moins allumées
                       d'abord : la clochette monte, et les plus grosses
                       arrivent en dernier. Avec beaucoup de cases, on
                       presse un peu le pas pour ne pas faire attendre. */
                    const order = [...s.prizes].sort(
                        (a, b) => a.level - b.level || a.i - b.i
                    );
                    const pace = Math.max(
                        110,
                        SPEED.reveal - Math.max(0, order.length - 8) * 5
                    );
                    const prizes: Record<number, Prize> = {};
                    let k = 0;
                    for (const p of order) {
                        prizes[p.i] = p;
                        patch({ prizes: { ...prizes } });
                        sfx.xp(k++, p.level);
                        vibrate(4);
                        await wait(pace);
                    }
                    await wait(SPEED.show);
                    /* Le retour au jeu, en deux temps. D'abord toute l'XP
                       quitte les cases et file vers la barre, qui se
                       remplit. Puis les lumières s'éteignent et les fruits
                       reprennent leur place avec un petit rebond, pendant
                       que les cases assombries retrouvent leurs couleurs. */
                    setCollect(true);
                    sfx.collect();
                    fly(
                        order.map((p) => p.i),
                        order.map(() => "#ffd23f")
                    );
                    patch({ score: s.score });
                    await wait(SPEED.collect);
                    setCollect(false);
                    const spent: Record<number, string> = {};
                    order.forEach((p) => (spent[p.i] = "spent"));
                    patch({
                        prizes: {},
                        focus: false,
                        lit: Array(C.N).fill(0),
                        fx: spent,
                    });
                    await wait(SPEED.settle);
                    patch({ fx: {} });
                    break;
                }
                case "left": {
                    /* Le niveau est réussi : chaque coup restant éclate sur
                       une case du plateau, l'une après l'autre, et paie son
                       XP sous les yeux (la barre et les étoiles montent).
                       Rien n'est tiré ici : les règles ont déjà compté
                       l'XP, l'écran ne fait que la montrer coup par coup. */
                    flashes.current += 1;
                    setFlash({
                        text: t("leftFlash", { xp: n(s.gain) }),
                        key: flashes.current,
                    });
                    sfx.extra();
                    await wait(SPEED.extra);
                    const per = Math.round(s.gain / s.left);
                    const base = s.score - s.gain;
                    const spots = cur
                        .map((v, i) => (v !== null && v >= 0 ? i : -1))
                        .filter((i) => i >= 0)
                        .sort(() => Math.random() - 0.5);
                    const pace = Math.max(110, 260 - s.left * 12);
                    for (let k = 0; k < s.left; k++) {
                        const cell = spots[k % Math.max(1, spots.length)];
                        patch({
                            score: Math.min(s.score, base + per * (k + 1)),
                            fx: cell === undefined ? {} : { [cell]: "pop" },
                        });
                        if (cell !== undefined) {
                            popXp([cell], per);
                            fly(
                                [cell],
                                [syms[cur[cell] as number]?.tint ?? "#ffd23f"]
                            );
                        }
                        sfx.pop(k);
                        vibrate(5);
                        await wait(pace);
                    }
                    patch({ score: s.score, fx: {} });
                    await wait(SPEED.show * 0.6);
                    break;
                }
                case "end":
                    break;
            }
        }
    };

    const swap = async (a: number, b: number) => {
        if (!game || !live || busy || !view) return;
        setSel(null);
        setHint(null);
        if (!C.adjacent(a, b)) return;
        if (
            C.fixed(game.board, game.cage, a) ||
            C.fixed(game.board, game.cage, b)
        ) {
            setInfo(t("blocked"));
            sfx.nope();
            vibrate(6);
            return;
        }
        if (!C.swapMakes(game.board, a, b, game.cage)) {
            setInfo(t("nope"));
            sfx.nope();
            vibrate(6);
            setShown({ ...fromGame(game), fx: { [a]: "nope", [b]: "nope" } });
            await wait(SPEED.nope);
            setShown(null);
            return;
        }
        setBusy(true);
        setInfo(null);
        sfx.swipe();
        vibrate(5);
        // L'échange se voit tout de suite ; la réponse du serveur arrive pendant.
        const board = game.board.slice();
        [board[a], board[b]] = [board[b], board[a]];
        const first: Shown = {
            ...fromGame(game),
            board,
            moves: game.moves - 1,
            fx: { [a]: "swapped", [b]: "swapped" },
        };
        setShown(first);
        try {
            const [res] = await Promise.all([
                play<{ steps: Step[] }>({ action: "cascade-swap", a, b }),
                wait(SPEED.swap),
            ]);
            await animate(res.result.steps, first);
            // Le message du dernier moment (une chaîne, le bonus) ne reste pas.
            setInfo(null);
            setView(res.state);
            const after = (res.state.prog as unknown as { cascade?: Game })
                .cascade;
            // Les trois derniers coups : un battement grave, pour la tension.
            if (after && !after.over && after.moves <= 3) sfx.low();
            if (after?.over) {
                if (after.reason === "won") sfx.fanfare();
                else sfx.lost();
                track("game_end", {
                    level: after.level,
                    won: after.reason === "won",
                    score: after.score,
                    left: after.left,
                    stars: after.stars,
                    goal: after.goal.kind,
                });
            }
        } catch (e) {
            if (e instanceof ApiError) {
                if (e.code !== "account_required")
                    toast(apiText(e.message), "bad");
                if (e.status === 409 || e.status === 401) void reload();
            } else toast(String((e as Error)?.message ?? e), "bad");
        } finally {
            setShown(null);
            setBusy(false);
        }
    };

    /* Toucher, puis toucher une voisine ; ou glisser une case vers sa voisine. */
    const drag = useRef<{
        i: number;
        x: number;
        y: number;
        moved: boolean;
    } | null>(null);
    const down = (i: number) => (e: ReactPointerEvent) => {
        if (!live || busy) return;
        drag.current = { i, x: e.clientX, y: e.clientY, moved: false };
    };
    const move = (e: ReactPointerEvent) => {
        const d = drag.current;
        if (!d || d.moved) return;
        const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
        d.moved = true;
        const r = Math.floor(d.i / C.W),
            c = d.i % C.W;
        let j = -1;
        if (Math.abs(dx) > Math.abs(dy)) {
            if (dx > 0 && c < C.W - 1) j = d.i + 1;
            if (dx < 0 && c > 0) j = d.i - 1;
        } else {
            if (dy > 0 && r < C.H - 1) j = d.i + C.W;
            if (dy < 0 && r > 0) j = d.i - C.W;
        }
        if (j >= 0) void swap(d.i, j);
    };
    const up = (i: number) => () => {
        const d = drag.current;
        drag.current = null;
        if (!d || d.moved || !live || busy) return;
        if (sel === null) {
            setSel(i);
            sfx.pick();
        } else if (sel === i) setSel(null);
        else if (C.adjacent(sel, i)) void swap(sel, i);
        else {
            setSel(i);
            sfx.pick();
        }
    };

    // Le plateau vide d'avant une nouvelle partie : ni cases ni ancien score.
    const blank = starting && !shown;
    /* L'objectif du niveau affiché (celui de la partie, sinon celui qui
       attend) : la barre montre ce qu'il demande, XP, fruits, caisses ou
       cages. Les étoiles, elles, se gagnent toujours à l'XP. */
    const lv = game && !blank ? game : null;
    /* Le défi du jour n'a pas d'objectif qui l'arrête : la barre va jusqu'à
       la médaille d'or, la première étoile (le bronze) s'allume à `target`. */
    const daily = !!lv?.daily;
    const goal: Goal = (lv?.goal ?? cz.next.goal) as Goal;
    const target = lv ? lv.target : cz.next.target;
    const barTarget = daily && lv ? lv.starsAt[1] : target;
    const starsAt: number[] = lv ? lv.starsAt : cz.next.stars;
    const score = view && !blank ? view.score : 0;
    const progress =
        goal.kind === "xp" ? score : view && !blank ? view.done : 0;
    const levelNo = lv ? lv.level : cz.level;
    const title = daily ? t("daily.title") : t("level", { n: levelNo });
    const moves = view && !blank ? view.moves : cz.next.moves;
    /* Les étoiles qu'on aurait en réussissant maintenant : la première
       s'allume avec l'objectif, les deux autres avec l'XP. */
    const lit = progress >= target ? starsFor(score, starsAt) : 0;
    const nextStar =
        daily && score < target ? target : starsAt.find((x) => score < x);
    const goalText = daily
        ? t("daily.goal", { moves: lv?.moves ?? 0 })
        : t(`goalText.${goal.kind}`, {
              n: n(target),
              fruit:
                  goal.type === null
                      ? ""
                      : tc(`items.${syms[goal.type].image}`),
          });

    return (
        <section className="cascade" aria-label={t("label")}>
            {/* Au-dessus du cadre : le niveau, centré, puis la barre d'XP sur
                toute la largeur du cadre. Les éclats des fruits fusionnés
                volent jusqu'ici. Les coups restants sont en petit, dessous. */}
            <div className="cz-goal">
                <b className="cz-level">{title}</b>
                <div
                    className={`cz-bar is-${goal.kind}`}
                    ref={barRef}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={barTarget}
                    aria-valuenow={Math.min(progress, barTarget)}
                    aria-label={goalText}
                >
                    <i
                        style={{
                            width: `${Math.min(100, (progress / barTarget) * 100)}%`,
                        }}
                    />
                    <span>
                        <GoalIcon goal={goal} syms={syms} />
                        {daily
                            ? n(progress)
                            : `${n(Math.min(progress, target))} / ${n(target)}`}
                        {goal.kind === "xp" ? " XP" : ""}
                    </span>
                </div>
                {/* Sous la barre : les coups restants, et les étoiles avec
                    l'XP qu'il faut pour la suivante. */}
                <div className="cz-under">
                    <span
                        className={`cz-moves ${!blank && live && moves <= 3 ? "is-low" : ""}`}
                    >
                        {t("movesLeft", { n: moves })}
                    </span>
                    <span
                        className="cz-starbar"
                        title={t("starsHint")}
                        aria-label={t("starsNow", { n: lit })}
                    >
                        <Stars n={lit} size={15} />
                        <small>
                            {nextStar && goal.kind !== "xp"
                                ? `${n(score)} / ${n(nextStar)} XP`
                                : nextStar
                                  ? `${n(nextStar)} XP`
                                  : `${n(score)} XP`}
                        </small>
                    </span>
                </div>
            </div>

            <div className="cz-wrap">
                <div
                    className={`cz-board ${live || starting ? "" : "is-idle"} ${view?.focus ? "is-focus" : ""} ${intro ? "is-intro" : ""} ${collect ? "is-collect" : ""}`}
                    ref={boardRef}
                    onPointerMove={move}
                    onPointerLeave={() => (drag.current = null)}
                    style={{ "--cz-w": C.W } as CSSProperties}
                    role="grid"
                    aria-label={t("label")}
                >
                    {Array.from({ length: C.N }, (_, i) => {
                        const k = blank
                            ? null
                            : view
                              ? view.board[i]
                              : (i * 5 + Math.floor(i / C.W)) % C.TYPES;
                        const lvl = view && !blank ? view.lit[i] : 0;
                        const p = view?.prizes[i];
                        const fx = view?.fx[i] ?? "";
                        const d = view?.drop?.[i] ?? 0;
                        const isHint =
                            !!hint && (hint[0] === i || hint[1] === i);
                        return (
                            <div
                                key={i}
                                className={[
                                    "cz-cell",
                                    lvl && !p ? `l${lvl}` : "",
                                    sel === i ? "is-sel" : "",
                                    isHint ? "is-hint" : "",
                                    lvl || p ? "is-lit" : "",
                                    fx === "spent" ? "is-spent" : "",
                                ].join(" ")}
                                onPointerDown={down(i)}
                                onPointerUp={up(i)}
                                role="gridcell"
                            >
                                {k === null ? null : (
                                    <Tile
                                        key={d > 0 ? `${gen}-${i}` : `s-${i}`}
                                        k={k}
                                        world={world}
                                        caged={
                                            !!view && !blank && !!view.cage[i]
                                        }
                                        fx={fx}
                                        drop={d}
                                        delay={
                                            intro
                                                ? (C.H -
                                                      1 -
                                                      Math.floor(i / C.W)) *
                                                      SPEED.introRow +
                                                  (i % C.W) * SPEED.introCol
                                                : 0
                                        }
                                    />
                                )}
                                {/* Le bonus : l'XP que paie cette case. */}
                                {p ? (
                                    <b className={`cz-xp is-l${p.level}`}>
                                        +{p.xp}
                                    </b>
                                ) : null}
                                {lvl > 1 && !p ? (
                                    <span
                                        className="cz-stars"
                                        aria-hidden="true"
                                    >
                                        {Array.from({ length: lvl }, (_, s) => (
                                            <Icon
                                                key={s}
                                                name="star"
                                                size={8}
                                            />
                                        ))}
                                    </span>
                                ) : null}
                            </div>
                        );
                    })}
                </div>
                {flash ? (
                    <div
                        key={flash.key}
                        className="cz-flash"
                        onAnimationEnd={() => setFlash(null)}
                    >
                        {flash.text}
                    </div>
                ) : null}
                {praise ? (
                    <div
                        key={praise.key}
                        className={`cz-praise is-r${praise.rank}`}
                        onAnimationEnd={() => setPraise(null)}
                        aria-live="polite"
                    >
                        {t(`praise.${praise.rank}`)}
                    </div>
                ) : null}

                {!live && !busy && !starting ? (
                    <div className={`cz-card ${game?.over ? "is-end" : ""}`}>
                        {game?.over ? (
                            <EndCard
                                key={`${game.daily ?? ""}-${game.level}-${game.turns}`}
                                game={game}
                                onNext={() => void start()}
                                onReplay={() =>
                                    void start(
                                        game.daily ? "daily" : game.level
                                    )
                                }
                                onHome={onHome}
                            />
                        ) : (
                            <>
                                <h2>{t("level", { n: cz.level })}</h2>
                                <p className="cz-muted">
                                    {t("first", {
                                        goal: goalText,
                                        moves: cz.next.moves,
                                    })}
                                </p>
                                <button
                                    type="button"
                                    className="btn primary big wide"
                                    onClick={() => void start()}
                                >
                                    {t("play")}
                                </button>
                            </>
                        )}
                    </div>
                ) : null}
            </div>

            {/* Sous le plateau, sur une ligne : le mode d'emploi à gauche, le
                conseil du moment au milieu, l'indice (une ampoule) à droite. */}
            <div className="cz-foot">
                <button
                    type="button"
                    className="cz-help-btn"
                    aria-label={t("help.title")}
                    onClick={() => {
                        sfx.tap();
                        setHelp(true);
                    }}
                >
                    <Icon name="help" size={20} />
                </button>
                <p className="cz-info" aria-live="polite">
                    {info ?? (live ? goalText : "")}
                </p>
                <button
                    type="button"
                    className="cz-hint-btn"
                    disabled={!live || busy || cz.bulbs < 1 || !!hint}
                    aria-label={t("hintBtn", { n: cz.bulbs })}
                    title={t("hintBtn", { n: cz.bulbs })}
                    onClick={() => void askHint()}
                >
                    <Bulb />
                    <b>{cz.bulbs}</b>
                </button>
            </div>
            {help ? <HelpSheet onClose={closeHelp} /> : null}
        </section>
    );
}

/* Une case : un fruit, un bonus ou une caisse. `drop` : de combien de lignes elle tombe (l'animation part de là). */
function Tile({
    k,
    world,
    caged = false,
    fx,
    drop,
    delay = 0,
}: {
    k: number;
    /** Le monde joué : ses objets et ses bonus. */
    world: World;
    /** Un fruit en cage : la cage est posée dessus et tombe avec lui. */
    caged?: boolean;
    fx: string;
    drop: number;
    /** L'entrée du plateau : le retard de cette case, en ms. */
    delay?: number;
}) {
    const t = useTranslations("app.cascade");
    const tc = useTranslations("content");
    const syms = world.symbols;
    const style = { "--d": drop, "--delay": `${delay}ms` } as CSSProperties;
    const cls = `cz-tile ${fx ? `is-${fx}` : ""} ${drop > 0 ? "is-fall" : ""}`;
    if (k === C.CAISSE) {
        return (
            <div
                className={`${cls} cz-crate`}
                style={style}
                role="img"
                aria-label={t("crate")}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={art("cascade/crate.webp")}
                    alt=""
                    draggable={false}
                    decoding="async"
                />
            </div>
        );
    }
    const special = SPECIAL_KEY[k];
    const sym = syms[k] ?? syms[0];
    const image = special ? world.specials[special] : `kids/${sym.image}.webp`;
    return (
        <div
            className={`${cls} ${special ? `cz-special is-${special}` : ""} ${caged ? "is-caged" : ""}`}
            style={
                {
                    ...style,
                    "--tint": sym.tint,
                    // Le reflet holographique des bonus est découpé à la forme de l'image.
                    ...(special ? { "--img": `url(${art(image)})` } : {}),
                } as CSSProperties
            }
            aria-label={
                special
                    ? world.id === "fruits"
                        ? t(`special.${special}`)
                        : tc(`items.${itemOf(image)}`)
                    : caged
                      ? t("cage")
                      : undefined
            }
        >
            {/* Les fruits sont ceux de la collection (art/kids) : la même
                image, en plus grand que la case pour qu'elle déborde un peu. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art(image)} alt="" draggable={false} decoding="async" />
            {special ? <i className="cz-holo" aria-hidden="true" /> : null}
            {caged ? <Cage /> : null}
            {/* La cage qui vient de s'ouvrir vole en éclats. */}
            {fx === "crack" ? <Cage broken /> : null}
        </div>
    );
}

/** La cage posée sur un fruit ; celle qui s'ouvre (`broken`) vole en éclats. */
function Cage({ broken = false }: { broken?: boolean }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            className={`cz-cage ${broken ? "is-break" : ""}`}
            src={art("cascade/cage.webp")}
            alt=""
            draggable={false}
            decoding="async"
        />
    );
}

/** L'ampoule de l'indice. */
function Bulb() {
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            className="cz-bulb"
            src={art("cascade/bulb.webp")}
            alt=""
            width={28}
            height={28}
            draggable={false}
            decoding="async"
        />
    );
}

/* ---------- Bonus du plateau, mode d'emploi ---------- */

const HELP_KEY = "holoworlds:cascade-help";
const seenHelp = () => {
    try {
        return window.localStorage.getItem(HELP_KEY) === "1";
    } catch {
        return true;
    }
};
const markHelp = () => {
    try {
        window.localStorage.setItem(HELP_KEY, "1");
    } catch {
        // Stockage refusé : le mode d'emploi reviendra, rien de grave.
    }
};

/* Le mode d'emploi, en cinq images : le jeu a ses propres règles (groupes
   de 4, cases qui s'allument, pomme dorée), on ne les devine pas tout seul. */
const HELP = [
    { id: "swap", img: `kids/${C.SYMBOLS[0].image}.webp` },
    { id: "goal", img: `kids/${C.SYMBOLS[2].image}.webp` },
    { id: "bonus", img: "cascade/special-basket.webp" },
    { id: "gold", img: "cascade/special-gold.webp" },
    { id: "stars", img: "cascade/help-stars.webp" },
] as const;

function HelpSheet({ onClose }: { onClose: () => void }) {
    const t = useTranslations("app.cascade.help");
    const [i, setI] = useState(0);
    const step = HELP[i];
    const last = i === HELP.length - 1;
    return (
        <Modal onClose={onClose} label={t("title")}>
            <div className="cz-help">
                <div className={`cz-help-art is-${step.id}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={art(step.img)}
                        alt=""
                        draggable={false}
                        decoding="async"
                    />
                </div>
                <h2>{t(`${step.id}.title`)}</h2>
                <p>{t(`${step.id}.text`)}</p>
                <div className="cz-help-dots" aria-hidden="true">
                    {HELP.map((h, n) => (
                        <i key={h.id} className={n === i ? "is-on" : ""} />
                    ))}
                </div>
                <button
                    type="button"
                    className="btn primary big wide"
                    onClick={() => {
                        sfx.tap();
                        if (last) onClose();
                        else setI(i + 1);
                    }}
                >
                    {last ? t("go") : t("next")}
                </button>
            </div>
        </Modal>
    );
}

/* Le bilan d'un niveau. Réussi : on fête (rayons, confettis, l'XP qui monte
   comme un compteur) et on propose le niveau suivant. Raté : jamais « Game
   over », on dit combien d'XP il manquait et on propose de retenter tout de
   suite. */
function EndCard({
    game,
    onNext,
    onReplay,
    onHome,
}: {
    game: Game;
    /** Le niveau suivant, ou le même s'il est raté. */
    onNext: () => void;
    /** Rejouer ce niveau réussi, pour ses étoiles, ou le défi du jour. */
    onReplay: () => void;
    onHome?: () => void;
}) {
    const t = useTranslations("app.cascade");
    const { reduced, state } = useApp();
    const { n, date } = useFormat();
    const counted = useCountUp(game.score, reduced);
    // Le meilleur essai du défi aujourd'hui (celui-ci compris : le moteur l'a déjà compté).
    const best = state.daily.day === game.daily ? state.daily.score : 0;
    const won = game.reason === "won" || game.reason === "daily";
    const daily = game.reason === "daily";
    const { toast } = useApp();
    const done = game.goal.kind === "xp" ? game.score : game.done;
    /* Un niveau réussi et le défi du jour se partagent par un message
       texte : le score, les étoiles (ou les médailles), l'invitation et
       l'adresse du jeu. Pas d'image jointe (4 décembre 2026) : WhatsApp
       laissait tomber le texte, donc le lien, dès qu'une image partait avec.
       L'aperçu sous le lien vient du site lui-même (balises Open Graph de
       layout.tsx, bannière public/og.jpg), comme pour les jeux mobiles.
       Le partage du navigateur (navigator.share) d'abord, appelé tout de
       suite, car il n'est permis que juste après le toucher ; la WebView
       d'Android ne l'a pas : là, celui de Capacitor (shareNative, native.ts) ;
       sinon (un ordinateur sans partage), le message est copié. */
    const stars = "★".repeat(game.stars) + "☆".repeat(3 - game.stars);
    // Le jour du défi (« 2026-12-04 ») lu à midi, heure de l'appareil : lu
    // seul, il tombe à minuit UTC, donc la veille sur le continent américain.
    const day = game.daily ? date(`${game.daily}T12:00:00`, false) : "";
    const shareText = `${
        daily
            ? t("daily.share", { xp: n(game.score), stars, day })
            : t("shareLevel", { n: game.level, xp: n(game.score), stars })
    }\n${t("shareInvite")} ${SITE_URL}`;
    const copyText = async () => {
        try {
            await navigator.clipboard.writeText(shareText);
            toast(t("daily.copied"), "good");
        } catch {
            toast(shareText, "info");
        }
    };
    const share = async () => {
        sfx.tap();
        if (navigator.share) {
            try {
                await navigator.share({ text: shareText });
                return;
            } catch (e) {
                // Le joueur a fermé le partage : rien de plus.
                if ((e as Error)?.name === "AbortError") return;
            }
        }
        try {
            if (await shareNative(shareText)) return;
        } catch {
            // Le partage d'Android a échoué : le message est copié.
        }
        await copyText();
    };
    const nextStar = game.starsAt.find((x) => game.score < x);
    /* Les rayons tournent autour du titre, où qu'il tombe : on mesure le
       milieu du titre plutôt que de deviner un pourcentage. */
    const fx = useRef<HTMLDivElement>(null);
    const head = useRef<HTMLHeadingElement>(null);
    useLayoutEffect(() => {
        const box = fx.current;
        const h = head.current;
        if (!box || !h) return;
        const place = () => {
            const a = box.getBoundingClientRect();
            const b = h.getBoundingClientRect();
            box.style.setProperty(
                "--ray-y",
                `${b.top + b.height / 2 - a.top}px`
            );
        };
        place();
        const ro = new ResizeObserver(place);
        ro.observe(box);
        ro.observe(h);
        return () => ro.disconnect();
    }, []);
    return (
        <>
            <div className="cz-end-fx" aria-hidden="true" ref={fx}>
                {won ? <span className="cz-end-rays" /> : null}
                {won
                    ? CONFETTI.map((c, i) => (
                          <i
                              key={i}
                              style={
                                  {
                                      "--x": `${c.x}%`,
                                      "--delay": `${c.delay}ms`,
                                      "--turn": `${c.turn}deg`,
                                      "--c": c.color,
                                  } as CSSProperties
                              }
                          />
                      ))
                    : null}
            </div>
            <small className="cz-end-kicker">
                {daily
                    ? t("daily.title")
                    : won
                      ? t("endWonKicker", { n: game.level })
                      : t("endLostKicker", { n: game.level })}
            </small>
            <h2 className="cz-end-title" ref={head}>
                {daily
                    ? t(`daily.medal.${game.stars}`)
                    : won
                      ? t("endGreat")
                      : t("endAlmost")}
            </h2>
            {won ? (
                <>
                    <Stars n={game.stars} size={44} pop />
                    <div className="cz-end-total">
                        <strong>{n(counted)} XP</strong>
                    </div>
                </>
            ) : null}
            <p className="cz-muted">
                {daily
                    ? game.score >= best
                        ? t("daily.record")
                        : t("daily.best", { xp: n(best) })
                    : won
                      ? nextStar
                          ? t("endNextStar", {
                                xp: n(nextStar - game.score),
                            })
                          : t("endPerfect")
                      : game.goal.kind === "xp"
                        ? t("endMissing", {
                              points: n(Math.max(0, game.target - done)),
                          })
                        : t("endMissingGoal", {
                              n: Math.max(0, game.target - done),
                          })}
            </p>
            <div className="cz-end-actions">
                {/* Le défi du jour : un nouvel essai d'abord (les essais sont
                    libres, le défi reste le même), le partage sur sa propre
                    ligne, puis les niveaux et l'accueil côte à côte. */}
                {daily ? (
                    <>
                        <button
                            type="button"
                            className="btn primary big"
                            onClick={onReplay}
                        >
                            {t("daily.again")}
                        </button>
                        <button
                            type="button"
                            className="btn big is-wide"
                            onClick={() => void share()}
                        >
                            {t("daily.shareBtn")}
                        </button>
                    </>
                ) : null}
                <button
                    type="button"
                    className={`btn big ${daily ? "" : "primary"}`}
                    onClick={onNext}
                >
                    {daily ? t("daily.toLevels") : won ? t("next") : t("again")}
                </button>
                {won && !daily ? (
                    <button
                        type="button"
                        className="btn big"
                        onClick={() => void share()}
                    >
                        {t("shareBtn")}
                    </button>
                ) : null}
                {won && !daily && game.stars < 3 ? (
                    <button
                        type="button"
                        className="btn big"
                        onClick={onReplay}
                    >
                        {t("replay")}
                    </button>
                ) : null}
                {onHome ? (
                    <button type="button" className="btn big" onClick={onHome}>
                        <GameIcon name="home" size={22} />
                        {t("toHome")}
                    </button>
                ) : null}
            </div>
        </>
    );
}

/** Trois étoiles, les `n` premières allumées. `pop` : elles arrivent une à
    une (bilan du niveau). */
function Stars({
    n,
    size,
    pop = false,
}: {
    n: number;
    size: number;
    pop?: boolean;
}) {
    return (
        <span className={`cz-stars3 ${pop ? "is-pop" : ""}`} aria-hidden="true">
            {[1, 2, 3].map((k) => (
                <i
                    key={k}
                    className={k <= n ? "is-on" : ""}
                    style={{ "--i": k - 1 } as CSSProperties}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={art(`cascade/star-${k <= n ? "on" : "off"}.webp`)}
                        alt=""
                        width={size}
                        height={size}
                        draggable={false}
                    />
                </i>
            ))}
        </span>
    );
}

/** Ce que l'objectif demande, en petit dans la barre : l'étoile d'XP, le
    fruit à récolter, une caisse ou une cage. */
function GoalIcon({ goal, syms }: { goal: Goal; syms: Sym[] }) {
    const image =
        goal.kind === "fruit" && goal.type !== null
            ? `kids/${syms[goal.type].image}.webp`
            : goal.kind === "crates"
              ? "cascade/goal-crate.webp"
              : goal.kind === "cages"
                ? "cascade/goal-cage.webp"
                : "cascade/xp.webp";
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="cz-goal-ic" src={art(image)} alt="" draggable={false} />
    );
}

/* Les confettis du bilan : des places et des retards fixes (pas de hasard au
   rendu, le serveur et le navigateur dessinent la même chose), aux couleurs
   des raretés et de l'or. */
const CONFETTI = Array.from({ length: 16 }, (_, i) => ({
    x: (i * 37 + 7) % 100,
    delay: (i * 173) % 900,
    turn: ((i * 97) % 360) - 180,
    color: ["#ffbe3b", "#4f9dff", "#45d68e", "#b56dff", "#ff7aa8"][i % 5],
}));

/** Un nombre qui monte de 0 à `target` en ralentissant, comme un compteur
    de machine à sous (tout de suite la valeur finale si les animations
    sont réduites). Un tintement de pièces quand il s'arrête. */
function useCountUp(target: number, reduced: boolean, ms = 1100) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        if (reduced || target <= 0) return;
        let raf = 0;
        const t0 = performance.now();
        const tick = (now: number) => {
            const p = Math.min(1, (now - t0) / ms);
            setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
            if (p < 1) raf = requestAnimationFrame(tick);
            else sfx.coins();
        };
        // Un court temps d'attente : la carte entre d'abord.
        const id = window.setTimeout(() => {
            raf = requestAnimationFrame(tick);
        }, 350);
        return () => {
            window.clearTimeout(id);
            cancelAnimationFrame(raf);
        };
    }, [target, reduced, ms]);
    return reduced ? target : value;
}
