"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import C from "@/lib/game/cascade.js";
import { useApp, useFormat } from "../context";
import { sfx, vibrate } from "../sound";
import { LevelStar } from "../ui";
import { art } from "@/lib/art";

/* Holo Worlds : l'accueil est un seul écran sans défilement. Le logo, le
 * niveau où on en est, le monde (qui mène à la carte des niveaux), un gros
 * bouton « Jouer » et le défi du jour.
 *
 * Les coffres, la collection, la boutique, les missions et le cadeau du jour
 * ont quitté l'écran le 4 décembre 2026 : le jeu ne garde que les fruits et
 * l'XP. Leurs vues (Boxes, Collection, Shop, Today…) et leurs règles sont
 * toujours dans le code, simplement plus affichées (App.tsx, HIDDEN). */

export default function Home() {
    return (
        <div className="home is-free">
            <Lobby />
        </div>
    );
}

function Lobby() {
    const t = useTranslations("app.lobby");
    const tc = useTranslations("content");
    const { state } = useApp();
    const [logoBroken, setLogoBroken] = useState(false);
    const level = state.cz.level;
    const world = C.worldOf(level);
    return (
        <section className="lobby is-solo" aria-label={t("label")}>
            {/* Le titre : l'image (art/ui/logo.webp) quand elle existe, sinon
                le nom en lettres dorées. */}
            <h1 className="lobby-title">
                {logoBroken ? (
                    <span className="lobby-name">Holo Worlds</span>
                ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        className="lobby-logo"
                        src={art("ui/logo.webp")}
                        alt="Holo Worlds"
                        onError={() => setLogoBroken(true)}
                    />
                )}
            </h1>
            <div className="lobby-level">
                <LevelStar level={level} size={84} />
                <b>{t("level", { n: level })}</b>
                {/* Les étoiles gagnées, sur trois par niveau réussi. */}
                <span className="lobby-stars">
                    ★ {state.cz.starsTotal} / {(level - 1) * 3}
                </span>
                {/* Le monde où on en est : il mène à la carte des niveaux. */}
                <Link
                    href="/map"
                    className="lobby-world"
                    onClick={() => sfx.tap()}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        className="lobby-world-ic"
                        src={art(`future/badge-${world.id}.webp`)}
                        alt=""
                        draggable={false}
                    />
                    <span>
                        <small>{t("world", { n: world.index + 1 })}</small>
                        {tc(`series.${world.id}`)}
                    </span>
                    <i aria-hidden="true">›</i>
                </Link>
            </div>
            <nav className="lobby-cta">
                <Link
                    href="/play"
                    className="lobby-btn is-play"
                    onClick={() => {
                        sfx.tap();
                        vibrate(4);
                    }}
                >
                    {t("play")}
                </Link>
                <DailyButton />
            </nav>
        </section>
    );
}

/* Le défi du jour : pas encore joué, le bouton brille et le lance ; joué, il
   montre le meilleur score du jour et ses médailles, et relance un essai (les
   essais sont libres, le défi reste le même jusqu'à minuit). */
function DailyButton() {
    const t = useTranslations("app.daily");
    const { state, act } = useApp();
    const { n } = useFormat();
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const d = state.daily;
    const prog = state.prog as unknown as {
        cascade?: { daily?: string | null; over?: boolean };
    };
    // Un défi commencé et pas fini : on le reprend.
    const running =
        !!prog.cascade?.daily &&
        prog.cascade.daily === d.day &&
        !prog.cascade.over;
    const go = async () => {
        if (busy) return;
        sfx.tap();
        vibrate(4);
        if (running) {
            router.push("/play");
            return;
        }
        setBusy(true);
        const r = await act({ action: "daily-start" });
        setBusy(false);
        if (r) router.push("/play");
    };
    const again = d.played && !running;
    return (
        <button
            type="button"
            className={`lobby-daily ${again ? "is-done" : ""}`}
            onClick={() => void go()}
            disabled={busy}
        >
            <Trophy />
            <span>
                <small>
                    {t("title")}
                    {again && d.done ? (
                        <b
                            className="lobby-daily-medals"
                            aria-label={t("medals", { n: d.stars })}
                        >
                            {" "}
                            {"★".repeat(d.stars)}
                            <em>{"★".repeat(3 - d.stars)}</em>
                        </b>
                    ) : null}
                </small>
                {running
                    ? t("resume")
                    : again && d.done
                      ? t("best", { xp: n(d.score) })
                      : t("play")}
            </span>
            {again ? (
                <b className="lobby-daily-again">{t("again")}</b>
            ) : running ? null : (
                <b className="lobby-daily-new">{t("new")}</b>
            )}
        </button>
    );
}

/** La coupe du défi du jour. */
function Trophy() {
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            className="lobby-daily-ic"
            src={art("future/ui-trophy.webp")}
            alt=""
            draggable={false}
        />
    );
}
