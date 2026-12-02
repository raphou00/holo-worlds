"use client";

import { art } from "@/lib/art";

/* Les sons de l'appli, joués avec WebAudio. Depuis le 27 novembre 2026, ce
 * sont des fichiers (art/audio/sfx/*.mp3, packs libres CC0 de Kenney, sources
 * dans art/audio/CREDITS.md) : un pop de bulle pour les boutons (fabriqué
 * avec ffmpeg, un sinus sans aigus : le clic d'avant faisait mal aux
 * oreilles),
 * des pops qui montent d'une note à chaque enchaînement dans Cascade, du bois
 * qu'on frappe pour les caisses, de petits jingles pizzicato pour les
 * récompenses, une bourse de pièces pour l'achat. Ils sont chargés au premier
 * geste (le contexte audio n'existe qu'à ce moment-là) ; tant qu'un fichier
 * n'est pas arrivé, ou s'il manque, le son synthétisé d'avant joue à sa place
 * (sinus et triangles, attaques rondes) : l'appli n'est jamais muette par
 * erreur.
 *
 * Trois réglages, gardés sur l'appareil (`pounwin:sound`) : les sons, la
 * musique et les vibrations, chacun indépendant des autres (fenêtre « Sons et
 * vibrations » du profil). Le son ne démarre qu'après un geste du joueur
 * (règle des navigateurs). */

export type SoundPrefs = { sfx: boolean; music: boolean; vibrate: boolean };
export type SoundPref = keyof SoundPrefs;

const KEY = "pounwin:sound";
/* L'ancien réglage unique « muet » (avant le 24 novembre 2026) : coupait les
   sons et les vibrations. Repris une fois, puis effacé. */
const OLD_KEY = "pounwin:mute";
const DEFAULTS: SoundPrefs = { sfx: true, music: true, vibrate: true };

const loadPrefs = (): SoundPrefs => {
    try {
        if (typeof localStorage === "undefined") return DEFAULTS;
        const raw = localStorage.getItem(KEY);
        if (raw) {
            const p = JSON.parse(raw) as Partial<SoundPrefs>;
            return {
                sfx: p.sfx !== false,
                music: p.music !== false,
                vibrate: p.vibrate !== false,
            };
        }
        if (localStorage.getItem(OLD_KEY) === "1") {
            localStorage.removeItem(OLD_KEY);
            return { sfx: false, music: false, vibrate: false };
        }
    } catch {
        /* Stockage indisponible ou réglage illisible : les valeurs par défaut. */
    }
    return DEFAULTS;
};

/* Un objet neuf à chaque changement : useSyncExternalStore compare les
   références pour savoir s'il faut redessiner. */
let prefs: SoundPrefs = loadPrefs();
const listeners = new Set<() => void>();

export const getPrefs = () => prefs;
/** Pour useSyncExternalStore : côté serveur, les valeurs par défaut. */
export const getServerPrefs = () => DEFAULTS;
export const onPrefs = (fn: () => void) => {
    listeners.add(fn);
    return () => {
        listeners.delete(fn);
    };
};
export const setPref = (key: SoundPref, on: boolean) => {
    if (prefs[key] === on) return;
    prefs = { ...prefs, [key]: on };
    try {
        localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
        /* Sans stockage, le réglage tient jusqu'au rechargement. */
    }
    if (key === "music") {
        if (on) music.start();
        else music.stop();
    }
    listeners.forEach((fn) => fn());
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let echo: DelayNode | null = null;
/* Les fichiers passent à côté de l'écho (dry) : un clic doublé sonne
   « bon marché ». Les jingles de récompense en reprennent un peu (wet). */
let dry: GainNode | null = null;

const audio = (): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!ctx) {
        const AC =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
                .webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.5;
        // Un écho court et discret : il donne de l'air aux sons de révélation.
        echo = ctx.createDelay(0.5);
        echo.delayTime.value = 0.16;
        const fb = ctx.createGain();
        fb.gain.value = 0.22;
        const wet = ctx.createGain();
        wet.gain.value = 0.28;
        echo.connect(fb).connect(echo);
        echo.connect(wet).connect(ctx.destination);
        master.connect(ctx.destination);
        master.connect(echo);
        dry = ctx.createGain();
        dry.gain.value = 0.8;
        dry.connect(ctx.destination);
        loadSamples(ctx);
        // Onglet caché : tout se tait (le contexte est suspendu), et reprend au retour.
        document.addEventListener("visibilitychange", () => {
            if (!ctx) return;
            if (document.hidden) void ctx.suspend();
            else if (prefs.sfx || prefs.music) void ctx.resume();
        });
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
};

/** Le contexte, seulement si les sons sont actifs. */
const sfxAudio = () => (prefs.sfx ? audio() : null);

/** À appeler sur un geste (pointerdown) : débloque le son sur iOS. */
export const unlock = () => {
    if (prefs.sfx || prefs.music) audio();
    if (prefs.music) music.start();
};

type Tone = {
    f: number;
    to?: number;
    d?: number;
    type?: OscillatorType;
    g?: number;
    at?: number;
    attack?: number;
};

const tone = ({
    f,
    to,
    d = 0.15,
    type = "sine",
    g = 0.2,
    at = 0,
    attack = 0.005,
}: Tone) => {
    const a = sfxAudio();
    if (!a || !master) return;
    const t = a.currentTime + at;
    const o = a.createOscillator();
    const v = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(g, t + attack);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(master);
    o.start(t);
    o.stop(t + d + 0.05);
};

const noise = ({
    d = 0.3,
    from = 400,
    to = 4000,
    g = 0.12,
    at = 0,
    q = 1.2,
}) => {
    const a = sfxAudio();
    if (!a || !master) return;
    const t = a.currentTime + at;
    const len = Math.ceil(a.sampleRate * d);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    src.buffer = buf;
    const bp = a.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = q;
    bp.frequency.setValueAtTime(from, t);
    bp.frequency.exponentialRampToValueAtTime(to, t + d);
    const v = a.createGain();
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(g, t + d * 0.3);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(bp).connect(v).connect(master);
    src.start(t);
};

/* ---------- Les sons en fichier ----------

   art/audio/sfx/<nom>.mp3, mono, le début de silence coupé (un clic doit
   partir à l'instant du toucher), pic à -3 dB : les volumes relatifs se
   règlent ici, au moment de jouer. Les jouer par WebAudio plutôt qu'avec
   <audio> permet d'en lancer plusieurs à la fois, à l'échantillon près, et
   d'en changer la hauteur (playbackRate) : un seul pop donne toute une
   gamme. */

const SAMPLES = [
    "tap",
    "swipe",
    "merge",
    "clear",
    "knock-1",
    "knock-2",
    "knock-3",
    "crack",
    "step",
    "reward-0",
    "reward-1",
    "reward-2",
    "reward-3",
    "reward-4",
    "sparkle",
    "bonus",
    "fanfare",
    "coins",
    "buy",
    "gain",
    "nope",
] as const;
type Sample = (typeof SAMPLES)[number];
const buffers: Partial<Record<Sample, AudioBuffer>> = {};

function loadSamples(a: AudioContext) {
    for (const name of SAMPLES) {
        fetch(art(`audio/sfx/${name}.mp3`))
            .then((r) =>
                r.ok ? r.arrayBuffer() : Promise.reject(new Error("absent"))
            )
            .then((b) => a.decodeAudioData(b))
            .then(
                (buf) => {
                    buffers[name] = buf;
                },
                // Fichier absent ou illisible : le repli synthétisé jouera.
                () => undefined
            );
    }
}

type Play = { g?: number; rate?: number; at?: number; wet?: boolean };

/** Joue un son en fichier. Faux s'il n'est pas (encore) chargé : l'appelant
    joue alors son repli synthétisé. Vrai aussi quand les sons sont coupés
    (rien à jouer, pas de repli non plus). */
const sample = (
    name: Sample,
    { g = 1, rate = 1, at = 0, wet = false }: Play = {}
): boolean => {
    const a = sfxAudio();
    if (!a) return true;
    const buf = buffers[name];
    if (!buf || !dry) return false;
    const src = a.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const v = a.createGain();
    v.gain.value = g;
    src.connect(v).connect(dry);
    if (wet && echo) v.connect(echo);
    src.start(a.currentTime + at);
    return true;
};

/** Un son en fichier, ou son repli. */
const play = (name: Sample, opts: Play, fallback: () => void) => {
    if (!sample(name, opts)) fallback();
};

// n demi-tons plus haut (ou plus bas, si négatif), en vitesse de lecture.
const semis = (n: number) => Math.pow(2, n / 12);
/* La gamme pentatonique majeure, en demi-tons : des notes qui montent et
   sonnent toujours juste ensemble (enchaînements, chute du plateau). */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const note = (i: number) =>
    semis(SCALE[Math.max(0, Math.min(SCALE.length - 1, i))]);
/* Une légère variation à chaque fois : le même clic cent fois de suite
   fatigue l'oreille, un clic qui bouge d'un rien ne se remarque pas. */
const vary = (amount = 0.04) => 1 + (Math.random() * 2 - 1) * amount;

/* iPhone : Safari n'a pas navigator.vibrate, mais depuis iOS 18 basculer un
   interrupteur natif (<input type="checkbox" switch>) donne un petit retour
   haptique, même caché. On s'en sert pour un « tic » ; une suite de
   vibrations devient quelques tics espacés. Avec Capacitor, plus tard, ce
   sera le vrai moteur de vibration du téléphone. */
let hapticLabel: HTMLLabelElement | null = null;
const isIOS = () =>
    typeof navigator !== "undefined" &&
    (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.userAgent.includes("Macintosh") &&
            navigator.maxTouchPoints > 1));
const iosTick = () => {
    if (!hapticLabel) {
        hapticLabel = document.createElement("label");
        hapticLabel.setAttribute("aria-hidden", "true");
        hapticLabel.style.display = "none";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.tabIndex = -1;
        input.setAttribute("switch", "");
        hapticLabel.appendChild(input);
        document.body.appendChild(hapticLabel);
    }
    hapticLabel.click();
};

/** Cet appareil sait-il vibrer (ou faire un tic, sur iPhone) ? */
export const canVibrate = () =>
    typeof navigator !== "undefined" &&
    (typeof navigator.vibrate === "function" || isIOS());

export const vibrate = (pattern: number | number[]) => {
    if (!prefs.vibrate) return;
    try {
        if (typeof navigator.vibrate === "function") {
            navigator.vibrate(pattern);
            return;
        }
        if (!isIOS()) return;
        // Les temps de début de chaque vibration (les cases paires du motif), trois au plus.
        const list = Array.isArray(pattern) ? pattern : [pattern];
        let at = 0;
        list.forEach((ms, i) => {
            if (i % 2 === 0 && i < 6) {
                if (at === 0) iosTick();
                else setTimeout(iosTick, at);
            }
            at += ms;
        });
    } catch {
        /* Pas de vibreur : rien à faire. */
    }
};

/* ---------- La musique ----------

   Une boucle douce, composée à la volée plutôt qu'un fichier : rien à
   télécharger, et elle ne se répète jamais tout à fait. Quatre accords lents
   (do, la mineur, fa, sol, 4,8 s chacun) joués par une nappe de triangles
   légèrement désaccordés, une basse ronde, et quelques notes de clochette
   piochées dans la gamme pentatonique : elles tombent toujours juste. Le
   volume reste bas, sous les sons du jeu ; elle s'efface pendant une
   révélation (`duck`) et se tait quand l'onglet est caché. */

const BAR = 4.8;
const MUSIC_LEVEL = 0.5;
const CHORDS = [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 392.0],
];
const BELLS = [1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];

let musicGain: GainNode | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let nextBar = 0;
let barIndex = 0;
let seed = 7;
// Un hasard tout simple et reproductible : la mélodie varie sans dépendre de Math.random.
const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
};

const voice = (
    a: AudioContext,
    f: number,
    t: number,
    { type = "triangle" as OscillatorType, g = 0.04, attack = 1.2, d = BAR }
) => {
    if (!musicGain) return;
    const o = a.createOscillator();
    const v = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(g, t + attack);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(musicGain);
    o.start(t);
    o.stop(t + d + 0.1);
};

const playBar = (a: AudioContext, t: number, i: number) => {
    const chord = CHORDS[i % CHORDS.length];
    // La nappe : chaque note deux fois, la seconde un rien plus haute, pour le chorus.
    chord.forEach((f) => {
        voice(a, f, t, { g: 0.03, attack: 1.4, d: BAR + 1.6 });
        voice(a, f * 1.003, t, {
            type: "sine",
            g: 0.025,
            attack: 1.6,
            d: BAR + 1.6,
        });
    });
    voice(a, chord[0] / 2, t, { type: "sine", g: 0.07, attack: 0.3, d: BAR });
    // Les clochettes : sur les croches, une fois sur trois environ.
    for (let k = 0; k < 8; k++) {
        if (rand() > 0.34) continue;
        const f = BELLS[Math.floor(rand() * BELLS.length)];
        const at = t + k * (BAR / 8);
        voice(a, f, at, { type: "sine", g: 0.03, attack: 0.01, d: 1.4 });
        voice(a, f * 2, at, { type: "sine", g: 0.006, attack: 0.01, d: 0.6 });
    }
};

const scheduleMusic = () => {
    const a = ctx;
    if (!a) return;
    if (nextBar < a.currentTime) nextBar = a.currentTime + 0.1;
    while (nextBar < a.currentTime + 2.5) {
        playBar(a, nextBar, barIndex);
        nextBar += BAR;
        barIndex += 1;
    }
};

const synth = {
    start() {
        if (musicTimer || !prefs.music) return;
        const a = audio();
        if (!a) return;
        if (!musicGain) {
            musicGain = a.createGain();
            musicGain.gain.value = 0;
            const lp = a.createBiquadFilter();
            lp.type = "lowpass";
            lp.frequency.value = 2600;
            musicGain.connect(lp).connect(a.destination);
            if (echo) lp.connect(echo);
        }
        const t = a.currentTime;
        musicGain.gain.cancelScheduledValues(t);
        musicGain.gain.setValueAtTime(musicGain.gain.value, t);
        musicGain.gain.linearRampToValueAtTime(MUSIC_LEVEL, t + 3);
        scheduleMusic();
        musicTimer = setInterval(scheduleMusic, 500);
    },
    stop() {
        if (musicTimer) clearInterval(musicTimer);
        musicTimer = null;
        if (!ctx || !musicGain) return;
        const t = ctx.currentTime;
        musicGain.gain.cancelScheduledValues(t);
        musicGain.gain.setValueAtTime(musicGain.gain.value, t);
        musicGain.gain.linearRampToValueAtTime(0, t + 0.8);
    },
    /** S'efface le temps d'une révélation, puis revient. */
    duck(seconds = 3) {
        if (!musicTimer || !ctx || !musicGain) return;
        const t = ctx.currentTime;
        musicGain.gain.cancelScheduledValues(t);
        musicGain.gain.setValueAtTime(musicGain.gain.value, t);
        musicGain.gain.linearRampToValueAtTime(MUSIC_LEVEL * 0.25, t + 0.4);
        musicGain.gain.setValueAtTime(MUSIC_LEVEL * 0.25, t + seconds);
        musicGain.gain.linearRampToValueAtTime(MUSIC_LEVEL, t + seconds + 2);
    },
};

/* Holo Worlds : deux musiques en fichier, celle du lobby et celle de la
   partie, servies par la route des images : art/audio/lobby.mp3 (« Feel
   Good Island », une musique d'île, 130 bpm) et art/audio/game.mp3 (« Buy
   Something! », une bossa nova, 120 bpm), deux boucles libres CC0
   d'OpenGameArt (art/audio/CREDITS.md). Rien n'est tiré de YouTube ou d'un
   jeu existant.

   Lues par WebAudio, pas par <audio> : un <audio loop> laisse un trou à
   chaque tour (le temps de relancer le fichier, plus le silence que le
   format mp3 ajoute au début), une source WebAudio en boucle enchaîne à
   l'échantillon près. On saute ce silence de tête s'il est là (`leadIn`),
   et la boucle s'arrête à la longueur exacte du morceau (LOOPS, des mesures
   entières ; chaque fichier garde 0,3 s du début recopiées après la fin,
   pour que la boucle ne touche jamais le bord du mp3). Tant qu'un fichier manque, la musique générée ci-dessus joue à
   sa place. */

export type MusicTrack = "lobby" | "game";
const LOOPS: Record<MusicTrack, number> = { lobby: 51.6909, game: 88 };
const FILE_LEVEL = 0.32;
let track: MusicTrack = "lobby";
let musicOn = false;
type Loaded = { buf: AudioBuffer; start: number };
const tracks: Partial<Record<MusicTrack, Loaded | "loading" | "missing">> = {};
let current: {
    t: MusicTrack;
    src: AudioBufferSourceNode;
    gain: GainNode;
} | null = null;

/** Le silence en tête du fichier décodé (celui du format mp3), en secondes :
    au plus 0,1 s, au cas où le navigateur ne l'aurait pas déjà retiré. */
const leadIn = (buf: AudioBuffer) => {
    const d = buf.getChannelData(0);
    const max = Math.min(d.length, Math.round(buf.sampleRate * 0.1));
    for (let i = 0; i < max; i++)
        if (Math.abs(d[i]) > 1e-4) return i / buf.sampleRate;
    return 0;
};

const loadTrack = (a: AudioContext, t: MusicTrack) => {
    if (tracks[t]) return;
    tracks[t] = "loading";
    fetch(art(`audio/${t}.mp3`))
        .then((r) =>
            r.ok ? r.arrayBuffer() : Promise.reject(new Error("absent"))
        )
        .then((b) => a.decodeAudioData(b))
        .then(
            (buf) => {
                tracks[t] = { buf, start: leadIn(buf) };
            },
            () => {
                tracks[t] = "missing";
            }
        )
        .finally(() => {
            if (musicOn && track === t) music.start();
        });
};

/** La piste en cours s'efface en fondu, puis s'arrête. */
const stopFile = () => {
    const c = current;
    current = null;
    if (!c || !ctx) return;
    const t = ctx.currentTime;
    c.gain.gain.cancelScheduledValues(t);
    c.gain.gain.setValueAtTime(c.gain.gain.value, t);
    c.gain.gain.linearRampToValueAtTime(0, t + 0.8);
    c.src.stop(t + 0.9);
};

const music = {
    start() {
        if (!prefs.music) return;
        musicOn = true;
        const a = audio();
        if (!a) return;
        const got = tracks[track];
        // En chargement : la piste d'avant continue, le relais suit.
        if (!got) return loadTrack(a, track);
        if (got === "loading") return;
        if (got === "missing") {
            stopFile();
            synth.start();
            return;
        }
        synth.stop();
        if (current?.t === track) return;
        stopFile();
        const src = a.createBufferSource();
        src.buffer = got.buf;
        src.loop = true;
        src.loopStart = got.start;
        src.loopEnd = Math.min(got.buf.duration, got.start + LOOPS[track]);
        const gain = a.createGain();
        gain.gain.value = 0;
        src.connect(gain).connect(a.destination);
        const t = a.currentTime;
        src.start(t, got.start);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(FILE_LEVEL, t + 1.5);
        current = { t: track, src, gain };
        // L'autre musique se prépare : le passage lobby ↔ partie sera immédiat.
        loadTrack(a, track === "lobby" ? "game" : "lobby");
    },
    stop() {
        musicOn = false;
        synth.stop();
        stopFile();
    },
    /** S'efface le temps d'une révélation, puis revient. */
    duck(seconds = 3) {
        synth.duck(seconds);
        if (!current || !ctx) return;
        const g = current.gain.gain;
        const t = ctx.currentTime;
        g.cancelScheduledValues(t);
        g.setValueAtTime(g.value, t);
        g.linearRampToValueAtTime(FILE_LEVEL * 0.25, t + 0.4);
        g.setValueAtTime(FILE_LEVEL * 0.25, t + seconds);
        g.linearRampToValueAtTime(FILE_LEVEL, t + seconds + 2);
    },
};

/** Change de musique : le lobby, ou la partie. La nouvelle prend le relais en
    fondu si la musique est allumée. */
export const setMusicTrack = (t: MusicTrack) => {
    if (t === track) return;
    track = t;
    if (musicOn) music.start();
};

// Les notes d'une gamme pentatonique majeure (do) : tout ce qui se suit sonne juste.
const PENTA = [
    523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98,
    1760, 2093,
];

/* Chaque son : le fichier d'abord, réglé (volume, hauteur), puis entre
   accolades le repli synthétisé d'avant, joué seulement si le fichier
   n'est pas là. */
export const sfx = {
    /** Un bouton, un onglet : un pop de bulle, jamais tout à fait le même. */
    tap: () =>
        play("tap", { g: 0.5, rate: vary(0.05) }, () =>
            tone({ f: 660, to: 520, d: 0.06, type: "triangle", g: 0.08 })
        ),
    /** Passer d'une boîte à l'autre, échanger deux cases. */
    swipe: () =>
        play("swipe", { g: 0.35, rate: vary() }, () =>
            noise({ d: 0.12, from: 1200, to: 3000, g: 0.05 })
        ),
    /** Le cadenas qu'on maintient : `p` de 0 à 1, le son monte avec. */
    charge: (p: number) =>
        tone({
            f: 180 + p * 520,
            d: 0.05,
            type: "triangle",
            g: 0.05 + p * 0.05,
        }),
    /** Un toucher sur la caisse : du bois qu'on frappe, un peu plus aigu à
        chaque coup (`p` de 0 à 1 : la part des touchers déjà donnés). */
    knock: (p: number) => {
        const k = Math.round(p * 4);
        play(
            `knock-${(k % 3) + 1}` as Sample,
            { g: 0.6 + p * 0.4, rate: note(k) * vary(0.02) },
            () => sfx.charge(p)
        );
    },
    /** La boîte s'ouvre : le bois qui cède, et un peu d'éclat. */
    burst: () => {
        play("crack", { g: 0.75 }, () =>
            tone({ f: 120, to: 50, d: 0.35, type: "sine", g: 0.35 })
        );
        sample("sparkle", { g: 0.25, at: 0.05 });
        noise({ d: 0.45, from: 300, to: 6000, g: 0.1 });
    },
    /** La lumière monte avant la révélation. */
    rise: (rank: number) => {
        music.duck(4 + rank * 0.4);
        noise({
            d: 0.9 + rank * 0.15,
            from: 200,
            to: 2000 + rank * 1200,
            g: 0.06,
            q: 0.8,
        });
        tone({
            f: 220,
            to: 330 + rank * 110,
            d: 1 + rank * 0.15,
            type: "sine",
            g: 0.06,
            attack: 0.4,
        });
    },
    /** La lumière passe à la rareté suivante (`i` à partir de 1) : une note
        de verre, plus haute à chaque marche. */
    step: (i: number) =>
        play("step", { g: 0.45, rate: note(i * 2) }, () =>
            sfx.charge(Math.min(1, 0.3 + i * 0.17))
        ),
    /** L'objet apparaît : un jingle d'autant plus long et montant que l'objet
        est rare (rang 0 à 4), avec des paillettes pour les plus rares. */
    reveal: (rank: number) => {
        const r = Math.max(0, Math.min(4, rank));
        const ok = sample(`reward-${r}` as Sample, { g: 0.7, wet: true });
        if (ok) {
            if (r >= 3) {
                sample("sparkle", { g: 0.35, at: 0.15 });
                tone({
                    f: 130.81,
                    d: 1.4,
                    type: "sine",
                    g: 0.12,
                    attack: 0.02,
                });
            }
            return;
        }
        const steps = 2 + r * 2;
        for (let i = 0; i < steps; i++) {
            const f = PENTA[Math.min(PENTA.length - 1, i + r)];
            tone({
                f,
                d: 0.5 + r * 0.1,
                type: "triangle",
                g: 0.12,
                at: i * 0.07,
            });
            tone({ f: f * 2, d: 0.3, type: "sine", g: 0.03, at: i * 0.07 });
        }
        if (r >= 3) {
            tone({ f: 130.81, d: 1.4, type: "sine", g: 0.18, attack: 0.02 });
            noise({ d: 1.2, from: 6000, to: 9000, g: 0.04, at: 0.1, q: 0.5 });
        }
    },
    /** Cascade : des cases qui s'assemblent. Un pop, une note plus haut à
        chaque enchaînement (`chain` à partir de 1) : la cascade « chante ». */
    merge: (chain: number) =>
        play("merge", { g: 0.7, rate: note(chain - 1) * vary(0.01) }, () =>
            sfx.charge(Math.min(1, 0.3 + chain * 0.2))
        ),
    /** Cascade : les cases assemblées disparaissent, un tintement de verre
        accordé sur l'enchaînement. */
    clear: (chain: number) =>
        play("clear", { g: 0.4, rate: note(chain + 1) }, () =>
            noise({ d: 0.3, from: 600, to: 5000, g: 0.08 })
        ),
    /** Cascade : une explosion brise la glace ou un cadenas voisin. Le
        craquement des caisses, plus court et plus aigu, et un éclat. */
    crack: () => {
        play("crack", { g: 0.5, rate: 1.5 * vary(0.04) }, () =>
            noise({ d: 0.18, from: 2500, to: 7000, g: 0.08 })
        );
        sample("sparkle", { g: 0.18, at: 0.03 });
    },
    /** Un bonus qui s'active (coups en plus, clé qui ouvre les cases). */
    bonus: () =>
        play("bonus", { g: 0.6, wet: true }, () => {
            tone({ f: 392, d: 0.14, type: "triangle", g: 0.12 });
            tone({ f: 587.33, d: 0.18, type: "triangle", g: 0.12, at: 0.08 });
            tone({ f: 783.99, d: 0.28, type: "triangle", g: 0.1, at: 0.16 });
        }),
    /** Des pièces reçues. */
    coins: () =>
        play("coins", { g: 0.6, rate: vary(0.05) }, () => {
            tone({ f: 1567.98, d: 0.12, type: "triangle", g: 0.09 });
            tone({ f: 2093, d: 0.2, type: "triangle", g: 0.09, at: 0.07 });
        }),
    /** Une caisse achetée : la bourse de pièces qu'on vide. */
    buy: () => play("buy", { g: 0.8 }, () => sfx.coins()),
    /** Une boîte qui rejoint la pile. */
    gain: () =>
        play("gain", { g: 0.45 }, () => {
            tone({ f: 392, d: 0.14, type: "triangle", g: 0.12 });
            tone({ f: 587.33, d: 0.18, type: "triangle", g: 0.12, at: 0.08 });
            tone({ f: 783.99, d: 0.28, type: "triangle", g: 0.1, at: 0.16 });
        }),
    /** Niveau supérieur, série complète, fin de partie. */
    fanfare: () =>
        play("fanfare", { g: 0.65, wet: true }, () => {
            [0, 2, 4, 5, 7].forEach((n, i) =>
                tone({
                    f: PENTA[n],
                    d: 0.45,
                    type: "triangle",
                    g: 0.12,
                    at: i * 0.09,
                })
            );
            tone({ f: 261.63, d: 1, type: "sine", g: 0.15, at: 0.36 });
        }),
    /** Le plateau qui se remplit en début de partie : un petit « plop » par
        ligne qui atterrit (`rows` lignes, `gap` secondes d'écart, la première
        après `from` s), de plus en plus aigu, comme des billes qui tombent. */
    drop: (rows: number, gap = 0.07, from = 0) => {
        for (let i = 0; i < rows; i++) {
            const at = from + i * gap;
            if (sample("merge", { g: 0.45, rate: note(i) * 0.9, at })) continue;
            const f = PENTA[Math.min(PENTA.length - 1, 1 + i)];
            tone({ f: f * 1.35, to: f, d: 0.1, type: "sine", g: 0.11, at });
            tone({ f: f * 2, d: 0.06, type: "triangle", g: 0.025, at });
        }
    },
    /* ---- Le jeu des fruits : un bruit par geste, tous synthétisés et
       accordés sur la même gamme pentatonique, pour que tout sonne juste
       ensemble quel que soit l'ordre. ---- */

    /** Toucher un fruit pour le choisir : une petite goutte, plus douce
        qu'un bouton. */
    pick: () => {
        tone({ f: 880 * vary(0.03), to: 1320, d: 0.07, type: "sine", g: 0.09 });
        tone({ f: 1760, d: 0.05, type: "triangle", g: 0.025, at: 0.03 });
    },
    /** Un bonus naît d'un gros groupe : trois notes de verre qui montent,
        avec des paillettes. */
    born: () => {
        [4, 6, 8].forEach((n, i) =>
            tone({
                f: PENTA[n],
                d: 0.22,
                type: "triangle",
                g: 0.1,
                at: i * 0.06,
            })
        );
        sample("sparkle", { g: 0.3, at: 0.1 });
    },
    /** Le panier explose : un coup sourd, des éclats. */
    boom: () => {
        tone({ f: 150, to: 45, d: 0.32, type: "sine", g: 0.4 });
        noise({ d: 0.28, from: 2500, to: 300, g: 0.16, q: 0.7 });
        noise({ d: 0.5, from: 5000, to: 9000, g: 0.04, at: 0.08, q: 0.5 });
    },
    /** Le fruit du dragon se charge avant de lancer ses rayons. */
    dragon: () => {
        tone({ f: 196, to: 784, d: 0.28, type: "sawtooth", g: 0.07 });
        noise({ d: 0.3, from: 800, to: 6000, g: 0.05, q: 2 });
    },
    /** Un rayon du fruit du dragon touche un fruit (`i` : son rang) : un
        « piou » de laser, un peu plus aigu à chaque rayon. */
    zap: (i: number) => {
        const f = PENTA[Math.min(PENTA.length - 1, 3 + (i % 7))];
        tone({ f: f * 2, to: f * 0.75, d: 0.11, type: "square", g: 0.035 });
        tone({ f: f * 3, to: f, d: 0.07, type: "sine", g: 0.04 });
    },
    /** La pomme dorée lance le bonus : un grand glissando de harpe et un
        accord qui tient. La musique s'efface un instant. */
    gold: () => {
        music.duck(3);
        PENTA.slice(0, 9).forEach((f, i) =>
            tone({ f, d: 0.35, type: "triangle", g: 0.07, at: i * 0.045 })
        );
        [523.25, 659.25, 783.99, 1046.5].forEach((f) =>
            tone({ f, d: 1.1, type: "sine", g: 0.06, at: 0.42, attack: 0.03 })
        );
        sample("sparkle", { g: 0.35, at: 0.3 });
    },
    /** Une case allumée paie son XP (`i` : son rang dans la série, `level` :
        son niveau, 1 à 3). Une clochette qui monte la gamme case après
        case ; une case très allumée sonne à l'octave, avec une quinte. */
    xp: (i: number, level = 1) => {
        // Huit notes qui montent, puis on repart d'en bas, un demi-ton plus haut : la série ne plafonne jamais.
        const base = PENTA[i % 8] * semis(Math.floor(i / 8));
        tone({ f: base, d: 0.3, type: "sine", g: 0.11, attack: 0.002 });
        tone({ f: base * 2, d: 0.2, type: "triangle", g: 0.04 });
        tone({ f: base * 3, d: 0.1, type: "sine", g: 0.02 });
        if (level >= 2)
            tone({ f: base * 1.5, d: 0.28, type: "sine", g: 0.05, at: 0.02 });
        if (level >= 3) {
            tone({ f: base * 2, d: 0.4, type: "sine", g: 0.07, at: 0.04 });
            noise({ d: 0.18, from: 7000, to: 10000, g: 0.025, q: 0.6 });
        }
    },
    /** La fin du bonus : toute l'XP file vers la barre, un souffle qui
        monte et un accord qui se pose. */
    collect: () => {
        noise({ d: 0.5, from: 500, to: 7000, g: 0.07, q: 1.5 });
        tone({ f: 392, to: 1568, d: 0.45, type: "sine", g: 0.07 });
        [783.99, 1046.5, 1318.51].forEach((f, i) =>
            tone({ f, d: 0.6, type: "triangle", g: 0.07, at: 0.42 + i * 0.03 })
        );
    },
    /** Une cage s'ouvre : deux tintements de métal. */
    cage: () => {
        tone({ f: 2637 * vary(0.03), d: 0.16, type: "triangle", g: 0.06 });
        tone({ f: 3520 * vary(0.03), d: 0.2, type: "sine", g: 0.05, at: 0.05 });
        noise({ d: 0.08, from: 6000, to: 9000, g: 0.04 });
    },
    /** Un beau coup salué au milieu du plateau (« Super ! », `rank` 0 à 3) :
        un arpège qui monte d'autant plus haut que le coup est beau, des
        paillettes à partir de « Génial ! ». */
    praise: (rank: number) => {
        const r = Math.max(0, Math.min(3, rank));
        for (let i = 0; i < 3 + r; i++)
            tone({
                f: PENTA[Math.min(PENTA.length - 1, i * 2 + r)],
                d: 0.22,
                type: "triangle",
                g: 0.07,
                at: i * 0.06,
            });
        if (r >= 1) sample("sparkle", { g: 0.2 + r * 0.06, at: 0.1 });
    },
    /** La fin de niveau : un coup restant éclate en XP (`i` : son rang). Une
        note qui monte coup après coup, comme les cases du bonus. */
    pop: (i: number) => {
        const base = PENTA[i % 8] * semis(Math.floor(i / 8));
        tone({ f: base, d: 0.16, type: "triangle", g: 0.08, attack: 0.002 });
        noise({ d: 0.12, from: 1500, to: 6000, g: 0.04 });
    },
    /** Un coup offert : deux notes joyeuses. */
    extra: () => {
        tone({ f: 783.99, d: 0.14, type: "triangle", g: 0.12 });
        tone({ f: 1174.66, d: 0.3, type: "triangle", g: 0.12, at: 0.1 });
        tone({ f: 2349.32, d: 0.2, type: "sine", g: 0.03, at: 0.1 });
    },
    /** Les fruits sont mélangés : des billes qu'on remue. */
    shuffle: () => {
        for (let i = 0; i < 6; i++)
            tone({
                f: PENTA[(i * 3) % 7] * vary(0.08),
                d: 0.07,
                type: "sine",
                g: 0.06,
                at: i * 0.05,
            });
        noise({ d: 0.35, from: 900, to: 3500, g: 0.05 });
    },
    /** L'indice s'allume : une idée, deux notes claires. */
    hint: () => {
        tone({ f: 1046.5, d: 0.12, type: "sine", g: 0.1 });
        tone({ f: 1567.98, d: 0.35, type: "sine", g: 0.1, at: 0.09 });
    },
    /** Il ne reste presque plus de coups : un battement grave, discret. */
    low: () => {
        tone({ f: 110, to: 82, d: 0.14, type: "sine", g: 0.22 });
        tone({ f: 110, to: 82, d: 0.14, type: "sine", g: 0.16, at: 0.18 });
    },
    /** Niveau raté : trois notes qui descendent doucement, sans punir. */
    lost: () =>
        [659.25, 587.33, 440].forEach((f, i) =>
            tone({ f, d: 0.35, type: "triangle", g: 0.09, at: i * 0.16 })
        ),
    /** Une action refusée, sans agresser. */
    nope: () =>
        play("nope", { g: 0.4 }, () => {
            tone({ f: 220, to: 180, d: 0.12, type: "triangle", g: 0.1 });
            tone({
                f: 196,
                to: 160,
                d: 0.16,
                type: "triangle",
                g: 0.08,
                at: 0.1,
            });
        }),
};
