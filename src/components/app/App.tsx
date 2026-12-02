"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
    type CSSProperties,
} from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { art } from "@/lib/art";
import { loadUiArt } from "./uiArt";
import { GameIcon, GameSprite } from "./GameIcons";
import { SoundSheet } from "./Settings";
import { SAVE_KEY } from "./local";
import { ApiError, getState, play, type AppState, type BoxAction } from "./api";
import {
    AppContext,
    useApp,
    useApiText,
    type AppApi,
    type ToastKind,
} from "./context";
import {
    getPrefs,
    getServerPrefs,
    onPrefs,
    setMusicTrack,
    sfx,
    unlock,
    vibrate,
} from "./sound";
import type { BoxView } from "@/lib/game/engine";
import Home from "./views/Home";
import Collection from "./views/Collection";
import Shop from "./views/Shop";
import Profile from "./views/Profile";
import History from "./views/History";
import Opening from "./views/Opening";
import Play from "./views/Play";
import MapView from "./views/Map";
import Boxes from "./views/Boxes";
import Odds from "./views/Odds";

/* La coquille de l'appli : montée une seule fois par le layout du groupe
 * (app), elle garde l'état du joueur et choisit la vue d'après l'adresse.
 * Les pages du groupe ne rendent rien : changer d'onglet ne recharge rien et
 * ne coupe pas une ouverture en cours.
 *
 * Mise en page, la même sur tous les écrans : en haut le logo et le solde,
 * rien d'autre ; en bas quatre icônes, qui s'effacent quand on descend dans
 * la page et reviennent dès qu'on remonte (useChrome). Pas de fenêtre
 * d'accueil : on arrive, on joue (une partie invité démarre toute seule). */

type View =
    | "home"
    | "play"
    | "boxes"
    | "collection"
    | "shop"
    | "profile"
    | "map"
    | "history"
    | "odds";

const ROUTES: Record<string, View> = {
    "/": "home",
    "/play": "play",
    "/boxes": "boxes",
    "/collection": "collection",
    "/shop": "shop",
    "/profile": "profile",
    "/map": "map",
    "/history": "history",
    "/odds": "odds",
};

/* Cinq onglets comme dans les jeux mobiles, l'accueil au milieu et plus
   gros ; le profil passe aussi par l'avatar en haut. */
const NAV: { href: string; view: View; key: string }[] = [
    { href: "/shop", view: "shop", key: "shop" },
    {
        href: "/collection",
        view: "collection",
        key: "collection",
    },
    { href: "/", view: "home", key: "home" },
    { href: "/boxes", view: "boxes", key: "boxes" },
    { href: "/profile", view: "profile", key: "profile" },
];
/* Masqué pour le moment (4 décembre 2026) : le jeu ne garde que les fruits
   et l'XP. La barre d'onglets ne s'affiche plus, et les pages des coffres, de
   la collection, de la boutique, de l'historique et des chances renvoient à
   l'accueil. Le code de ces vues reste en place. */
const SHOW_DOCK = false;
const HIDDEN = new Set<View>([
    "boxes",
    "collection",
    "shop",
    "history",
    "odds",
]);
/* Les vues sans onglet allument celui dont elles dépendent. */
const TAB_OF: Partial<Record<View, View>> = {
    play: "home",
    map: "home",
    history: "profile",
    odds: "shop",
};

type Toast = { id: number; text: string; kind: ToastKind };

const REDUCED = "(prefers-reduced-motion: reduce)";
const onReducedChange = (fn: () => void) => {
    const m = matchMedia(REDUCED);
    m.addEventListener("change", fn);
    return () => m.removeEventListener("change", fn);
};
/** Le réglage « réduire les animations » du système, suivi en direct. */
const useReducedMotion = () =>
    useSyncExternalStore(
        onReducedChange,
        () => matchMedia(REDUCED).matches,
        () => false
    );

/** Les réglages du son, de la musique et des vibrations (sound.ts), suivis en direct. */
export const useSoundPrefs = () =>
    useSyncExternalStore(onPrefs, getPrefs, getServerPrefs);

export default function App({
    uiArt = [],
}: {
    /** Les images du décor présentes dans art/ (src/lib/ui-art.ts). */
    uiArt?: string[];
}) {
    const t = useTranslations("app");
    const ts = useTranslations("shell");
    const pathname = usePathname();
    const route = pathname.replace(/\/+$/, "") || "/";
    const wanted: View = ROUTES[route] ?? "home";
    const view: View = HIDDEN.has(wanted) ? "home" : wanted;

    /* Holo Worlds : la musique de partie sur /play, celle du lobby
       partout ailleurs (sound.ts, fichiers art/audio/*.mp3). */
    useEffect(() => {
        setMusicTrack(view === "play" ? "game" : "lobby");
    }, [view]);
    /* L'accueil ne défile pas (royaume.css) : on y arrive toujours en haut,
       même si la page d'avant était descendue. */
    useEffect(() => {
        if (view === "home") window.scrollTo(0, 0);
    }, [view]);
    // Les images du décor déposées dans art/ui/ (uiArt.ts).
    useEffect(() => loadUiArt(uiArt), [uiArt]);

    const [phase, setPhase] = useState<"loading" | "ready" | "error">(
        "loading"
    );
    const [splashDone, setSplashDone] = useState(false);
    const [state, setState] = useState<AppState | null>(null);
    const [opening, setOpening] = useState<{ box: string; key: number } | null>(
        null
    );
    const [toasts, setToasts] = useState<Toast[]>([]);
    const reduced = useReducedMotion();
    const scrolled = useScrolled();
    const apiText = useApiText();

    const toast = useCallback((text: string, kind: ToastKind = "info") => {
        const id = Date.now() + Math.random();
        setToasts((l) => [...l.slice(-2), { id, text, kind }]);
        window.setTimeout(
            () => setToasts((l) => l.filter((x) => x.id !== id)),
            3400
        );
    }, []);

    const load = useCallback(async () => {
        try {
            setState(await getState());
            setPhase("ready");
        } catch {
            setPhase("error");
        }
    }, []);

    useEffect(() => {
        // Le premier chargement : la partie est lue sur l'appareil, après coup.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    /* La partie est dans le stockage de l'appareil : un autre onglet qui
       joue la modifie, celui-ci se remet à jour aussitôt. */
    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (e.key === SAVE_KEY) void load();
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, [load]);

    /* L'écran de chargement part quand l'état est là et les polices prêtes,
       jamais avant 700 ms (un éclair serait plus gênant qu'une attente) ni
       après 6 s. */
    const settled = phase === "ready" || phase === "error";
    useEffect(() => {
        if (!settled) return;
        let off = false;
        const min = new Promise((r) => setTimeout(r, 700));
        const cap = new Promise((r) => setTimeout(r, 6000));
        void Promise.race([Promise.all([min, document.fonts.ready]), cap]).then(
            () => {
                if (!off) setSplashDone(true);
            }
        );
        return () => {
            off = true;
        };
    }, [settled]);

    /* Le son (et la musique) se débloquent au premier geste, règle des
       navigateurs. Safari sur iPhone ne l'accepte qu'à la fin d'un toucher,
       d'où les trois écoutes ; unlock() ne fait rien de plus la deuxième fois. */
    useEffect(() => {
        const first = () => unlock();
        const events = ["pointerdown", "touchend", "keydown"] as const;
        events.forEach((e) =>
            window.addEventListener(e, first, { once: true, passive: true })
        );
        return () =>
            events.forEach((e) => window.removeEventListener(e, first));
    }, []);

    const setView = useCallback((v: BoxView) => {
        setState((prev) => (prev ? { ...prev, ...v } : prev));
    }, []);

    const act = useCallback(
        async <R,>(a: BoxAction): Promise<R | null> => {
            try {
                const { result, state: next } = await play<R>(a);
                setView(next);
                return result;
            } catch (e) {
                if (e instanceof ApiError) {
                    sfx.nope();
                    toast(apiText(e.message), "bad");
                    // Un autre onglet a pu changer la pile : on se remet à jour.
                    if (e.status === 409) void load();
                } else {
                    toast(ts("offline"), "bad");
                }
                return null;
            }
        },
        [load, setView, toast, ts, apiText]
    );

    const openBox = useCallback((box: string) => {
        sfx.tap();
        setOpening({ box, key: Date.now() });
    }, []);

    const api = useMemo<AppApi | null>(
        () =>
            state
                ? { state, reload: load, act, setView, toast, openBox, reduced }
                : null,
        [state, load, act, setView, toast, openBox, reduced]
    );

    const tab = TAB_OF[view] ?? view;

    return (
        <>
            <Aurora />
            <GameSprite />
            <Splash done={splashDone} label={ts("loading")} />
            {phase === "error" ? (
                <div className="fatal">
                    <p>{ts("offline")}</p>
                    <button
                        type="button"
                        className="btn primary"
                        onClick={() => void load()}
                    >
                        {t("retry")}
                    </button>
                </div>
            ) : null}
            {api ? (
                <AppContext.Provider value={api}>
                    <div className={`app view-${view}`}>
                        <div className="app-col">
                            <TopBar scrolled={scrolled} />
                            <main className="main" key={view}>
                                {view === "home" ? <Home /> : null}
                                {view === "play" ? <Play /> : null}
                                {view === "boxes" ? <Boxes /> : null}
                                {view === "collection" ? <Collection /> : null}
                                {view === "shop" ? <Shop /> : null}
                                {view === "profile" ? <Profile /> : null}
                                {view === "map" ? <MapView /> : null}
                                {view === "history" ? <History /> : null}
                                {view === "odds" ? <Odds /> : null}
                            </main>
                            {/* Plus de menu en bas pour le moment (SHOW_DOCK). */}
                            {SHOW_DOCK && view !== "play" ? (
                                <Dock tab={tab} />
                            ) : null}
                        </div>
                    </div>
                    {opening ? (
                        <Opening
                            key={opening.key}
                            box={opening.box}
                            onClose={() => setOpening(null)}
                            onNext={(b) =>
                                setOpening({ box: b, key: Date.now() })
                            }
                        />
                    ) : null}
                </AppContext.Provider>
            ) : null}
            <div className="toasts" role="status" aria-live="polite">
                {toasts.map((x) => (
                    <div key={x.id} className={`toast is-${x.kind}`}>
                        {x.text}
                    </div>
                ))}
            </div>
        </>
    );
}

/* ---------- Barres ---------- */

/* Le haut de page, une fois qu'on a descendu : la barre du haut prend un
   fond. Le menu du bas, lui, reste toujours visible (27.11) : il ne
   s'efface plus en descendant, comme dans les jeux mobiles. */
function useScrolled() {
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 4);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    return scrolled;
}

/* Cinq onglets en icônes dessinées (stand, album, tour, coffre, portrait) ; le nom s'affiche sous
   l'onglet ouvert, comme dans les jeux mobiles. Ils arrivent du bas l'un
   après l'autre (--i). */
function Dock({ tab }: { tab: View }) {
    const t = useTranslations("app.nav");
    return (
        <nav className="dock" aria-label={t("label")}>
            {NAV.map((n, i) => (
                <Link
                    key={n.view}
                    href={n.href}
                    className={`dock-link is-${n.view} ${tab === n.view ? "is-on" : ""}`}
                    aria-current={tab === n.view ? "page" : undefined}
                    aria-label={t(n.key)}
                    title={t(n.key)}
                    style={{ "--i": i } as CSSProperties}
                    onClick={() => {
                        sfx.tap();
                        vibrate(4);
                    }}
                >
                    {/* Les icônes dessinées (art/future/dock-<onglet>.webp,
                        même style que les objets) ; GameIcon reste pour le
                        reste de l'interface. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        className="gi dock-art"
                        src={art(`future/dock-${n.view}.webp`)}
                        alt=""
                        draggable={false}
                        decoding="async"
                    />
                    <span className="dock-name" aria-hidden="true">
                        {t(n.key)}
                    </span>
                </Link>
            ))}
        </nav>
    );
}

/* En haut : le logo à gauche, le solde à droite. Rien d'autre (le son, le
   compte sont dans le profil). */
function TopBar({ scrolled }: { scrolled: boolean }) {
    /* Pendant une partie (/play), le menu du bas est caché : les réglages
       portent le bouton « Quitter le jeu ». */
    const router = useRouter();
    const playing = usePathname().replace(/\/+$/, "") === "/play";
    const t = useTranslations("app.top");
    const tn = useTranslations("app.nav");
    const { state } = useApp();
    const [sound, setSound] = useState(false);
    const home = usePathname().replace(/\/+$/, "") === "";

    return (
        <header className={`top ${scrolled ? "is-scrolled" : ""}`}>
            {/* Le médaillon couronné mène au profil : le même dessin pour tout
                le monde, l'avatar choisi se voit sur la page du profil. */}
            <Link
                href="/profile"
                className="top-avatar"
                aria-label={t("profile", { level: state.cz.level })}
                onClick={() => sfx.tap()}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={art("future/dock-profile.webp")}
                    alt=""
                    width={56}
                    height={56}
                    draggable={false}
                />
            </Link>
            {/* Sans menu en bas, le profil a besoin d'un retour à l'accueil.
                Pendant une partie, on sort par les réglages. */}
            {home || playing ? null : (
                <Link
                    href="/"
                    className="top-home"
                    aria-label={tn("home")}
                    title={tn("home")}
                    onClick={() => sfx.tap()}
                >
                    {/* Le château dessiné du jeu (celui de l'ancien menu du
                        bas), dans un médaillon comme les réglages. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={art("future/dock-home.webp")}
                        alt=""
                        width={44}
                        height={44}
                        draggable={false}
                    />
                </Link>
            )}
            {/* Les réglages du son, en haut à droite. */}
            <button
                type="button"
                className="top-gear"
                aria-label={t("settings")}
                title={t("settings")}
                onClick={() => {
                    sfx.tap();
                    setSound(true);
                }}
            >
                <GameIcon name="gear" />
            </button>
            {sound ? (
                <SoundSheet
                    onClose={() => setSound(false)}
                    onQuit={
                        playing
                            ? () => {
                                  setSound(false);
                                  router.push("/");
                              }
                            : undefined
                    }
                />
            ) : null}
        </header>
    );
}

/* Le fond de toute l'appli : du blanc, et trois halos pastel qui dérivent
   lentement. C'est lui que les surfaces floutées laissent deviner. */
function Aurora() {
    return (
        <div className="aurora" aria-hidden="true">
            <i className="a1" />
            <i className="a2" />
            <i className="a3" />
        </div>
    );
}

/* L'écran de chargement : rendu par le serveur, il est là au premier
   affichage, avant le JavaScript. Le ciel du jeu avec des rayons de soleil
   qui tournent, l'icône de l'app qui rebondit (art/brand/app-icon-256.webp,
   le coffre doré de l'App Store), le logo doré (art/ui/logo.webp), puis une
   barre de chargement comme celle du niveau, qui se remplit et file à
   100 % quand tout est prêt. */
function Splash({ done, label }: { done: boolean; label: string }) {
    const [gone, setGone] = useState(false);
    const [logoBroken, setLogoBroken] = useState(false);
    /* Rendue par le serveur, l'image peut avoir échoué avant que React
       écoute son erreur : on regarde aussi au montage. */
    const logo = useRef<HTMLImageElement>(null);
    useEffect(() => {
        const im = logo.current;
        if (im?.complete && im.naturalWidth === 0) setLogoBroken(true);
    }, []);
    useEffect(() => {
        if (!done) return;
        const id = window.setTimeout(() => setGone(true), 600);
        return () => window.clearTimeout(id);
    }, [done]);
    if (gone) return null;
    return (
        <div
            className={`splash ${done ? "is-out" : ""}`}
            role="status"
            aria-busy={!done}
        >
            <div className="splash-rays" aria-hidden="true" />
            <div className="splash-stage">
                <span className="splash-icon" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={art("brand/app-icon-256.webp")}
                        alt=""
                        width={128}
                        height={128}
                        draggable={false}
                    />
                </span>
                {/* Le logo dessiné, ou le nom en lettres dorées tant qu'il
                    n'existe pas (le logo « Holo Fruits » est parti avec
                    l'ancien nom, art/ui/logo-holofruits.webp). */}
                {logoBroken ? (
                    <span className="lobby-name splash-name">Holo Worlds</span>
                ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        ref={logo}
                        className="splash-logo"
                        src={art("ui/logo.webp")}
                        alt="Holo Worlds"
                        draggable={false}
                        onError={() => setLogoBroken(true)}
                    />
                )}
                <div className="splash-bar" aria-hidden="true">
                    <i />
                </div>
                <span className="splash-label">{label}</span>
            </div>
        </div>
    );
}
