"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import B from "@/lib/game/boxes.js";
import { localeName } from "@/lib/i18n/catalog";
import { Icon } from "../icons";
import { useApp, useFormat } from "../context";
import { Avatar, LevelStar, Modal } from "../ui";
import { sfx } from "../sound";
import { setLocalProfile } from "../local";
import { useSoundPrefs } from "../App";
import { BackupSheet, LanguageSheet, SoundSheet } from "../Settings";

/* Le profil : qui on est, à quel niveau, et les réglages (nom et avatar,
 * langue, son, copie de secours). La collection et les coffres ne s'affichent
 * plus (4 décembre 2026). Holo Worlds n'a plus de
 * page « Jeu responsable » : ce n'est pas un jeu d'argent (pas de mise, pas
 * de gain en argent réel), comme n'importe quel jeu mobile à coffres.
 * Le son et la langue s'ouvrent dans une fenêtre (Settings.tsx). */

export default function Profile() {
    const t = useTranslations("app.profile");
    const { state } = useApp();
    const { n, date } = useFormat();
    /* Le pseudo et la date d'arrivée sont gardés avec la partie ; sans
       pseudo choisi, « Joueur ». */
    const name = state.local.name ?? t("player");
    const since = state.local.createdAt;
    const [editing, setEditing] = useState(false);
    const stats = (
        state.prog as { cascadeStats?: { games?: number; best?: number } }
    ).cascadeStats;
    const prefs = useSoundPrefs();
    const locale = useLocale();
    const [sheet, setSheet] = useState<"sound" | "language" | "backup" | null>(
        null
    );
    const soundOn = prefs.sfx || prefs.music;
    const pick = (s: "sound" | "language" | "backup") => {
        sfx.tap();
        setSheet(s);
    };

    return (
        <div className="page profile">
            {/* La carte du joueur : une plaque bleu nuit cerclée d'or, comme
                la barre de niveau de l'accueil. L'avatar et le nom en haut,
                le niveau dans son étoile et la jauge d'XP en dessous. */}
            <header className="profile-card">
                <button
                    type="button"
                    className="profile-avatar"
                    aria-label={t("menu.edit")}
                    onClick={() => {
                        sfx.tap();
                        setEditing(true);
                    }}
                >
                    <Avatar id={state.avatar} size={72} />
                </button>
                <div className="profile-id">
                    <h1>{name}</h1>
                    {since ? (
                        <p>{t("since", { date: date(since, false) })}</p>
                    ) : null}
                </div>
                <div className="profile-level">
                    <LevelStar level={state.cz.level} size={52} />
                    <div>
                        <b>{t("level", { n: state.cz.level })}</b>
                    </div>
                </div>
            </header>

            <div className="stats is-two">
                <div className="stat">
                    <b>{n(stats?.games ?? 0)}</b>
                    <span>{t("stats.games")}</span>
                </div>
                <div className="stat">
                    <b>{n(stats?.best ?? 0)}</b>
                    <span>{t("stats.bestXp")}</span>
                </div>
            </div>

            <nav className="menu card">
                <button
                    type="button"
                    className="menu-row"
                    aria-haspopup="dialog"
                    onClick={() => {
                        sfx.tap();
                        setEditing(true);
                    }}
                >
                    <Icon name="user" />
                    <span>{t("menu.edit")}</span>
                    <Icon name="chevron" size={18} className="menu-chev" />
                </button>
                <button
                    type="button"
                    className="menu-row"
                    aria-haspopup="dialog"
                    onClick={() => pick("language")}
                >
                    <Icon name="globe" />
                    <span>{t("menu.language")}</span>
                    <small className="menu-value">{localeName(locale)}</small>
                    <Icon name="chevron" size={18} className="menu-chev" />
                </button>
                <button
                    type="button"
                    className="menu-row"
                    aria-haspopup="dialog"
                    onClick={() => pick("sound")}
                >
                    <Icon name={soundOn ? "soundOn" : "soundOff"} />
                    <span>{t("menu.sound")}</span>
                    <small className="menu-value">
                        {t(soundOn ? "sound.on" : "sound.off")}
                    </small>
                    <Icon name="chevron" size={18} className="menu-chev" />
                </button>
                {/* La partie ne vit que sur l'appareil : un code pour
                    l'emporter ailleurs. */}
                <button
                    type="button"
                    className="menu-row"
                    aria-haspopup="dialog"
                    onClick={() => pick("backup")}
                >
                    <Icon name="shield" />
                    <span>{t("menu.backup")}</span>
                    <Icon name="chevron" size={18} className="menu-chev" />
                </button>
            </nav>

            {sheet === "sound" ? (
                <SoundSheet onClose={() => setSheet(null)} />
            ) : null}
            {sheet === "backup" ? (
                <BackupSheet onClose={() => setSheet(null)} />
            ) : null}
            {sheet === "language" ? (
                <LanguageSheet onClose={() => setSheet(null)} />
            ) : null}
            {editing ? (
                <ProfileSheet onClose={() => setEditing(false)} />
            ) : null}

            <footer className="legal-links">
                <p className="muted small">{t("fine")}</p>
            </footer>
        </div>
    );
}

/* Le pseudo et l'avatar : gardés avec la partie sur
 * l'appareil (local.ts). L'avatar est un objet de la collection, choisi
 * d'un toucher ; le pseudo s'enregistre avec le bouton. */
function ProfileSheet({ onClose }: { onClose: () => void }) {
    const t = useTranslations("app.profile.edit");
    const tc = useTranslations("content");
    const { state, setView, toast } = useApp();
    const [name, setName] = useState(state.local?.name ?? "");
    // Les avatars : les fruits du jeu (il n'y a plus de collection où piocher).
    const owned = B.ITEMS.filter((it) => it.series === "fruits");
    const pickAvatar = (id: string | null) => {
        sfx.tap();
        setView(setLocalProfile({ avatar: id }));
    };
    const save = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setView(setLocalProfile({ name }));
        sfx.gain();
        toast(t("saved"), "good");
        onClose();
    };
    return (
        <Modal onClose={onClose} label={t("title")}>
            <div className="profile-sheet">
                <h2>{t("title")}</h2>
                <form onSubmit={save} className="stack-form">
                    <label className="label" htmlFor="local-name">
                        {t("username")}
                    </label>
                    <input
                        id="local-name"
                        className="input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={20}
                        autoComplete="nickname"
                    />
                    <p className="label">{t("avatar")}</p>
                    <p className="muted small">{t("avatarHint")}</p>
                    <div
                        className="avatar-grid"
                        role="radiogroup"
                        aria-label={t("avatar")}
                    >
                        <button
                            type="button"
                            role="radio"
                            aria-checked={!state.avatar}
                            aria-label={t("avatarNone")}
                            title={t("avatarNone")}
                            className={!state.avatar ? "is-on" : ""}
                            onClick={() => pickAvatar(null)}
                        >
                            <Avatar id={null} size={56} />
                        </button>
                        {owned.map((it) => (
                            <button
                                key={it.id}
                                type="button"
                                role="radio"
                                aria-checked={state.avatar === it.id}
                                aria-label={tc(`items.${it.id}`)}
                                title={tc(`items.${it.id}`)}
                                className={
                                    state.avatar === it.id ? "is-on" : ""
                                }
                                onClick={() => pickAvatar(it.id)}
                            >
                                <Avatar id={it.id} size={56} />
                            </button>
                        ))}
                    </div>
                    <p className="muted small">{t("device")}</p>
                    <button type="submit" className="btn primary">
                        {t("save")}
                    </button>
                </form>
            </div>
        </Modal>
    );
}
