"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";
import { flagSrc, localeName } from "@/lib/i18n/catalog";
import { switchLocale } from "./locale";
import { Icon, type IconName } from "./icons";
import { Modal } from "./ui";
import { canVibrate, setPref, sfx, vibrate, type SoundPref } from "./sound";
import { useSoundPrefs } from "./App";
import { exportSave, importSave } from "./local";

/* Les deux fenêtres de réglages du profil : le son, et la langue. */

/** Un interrupteur : toute la ligne se touche, pas seulement la pastille.
    `role="switch"` dit son état aux lecteurs d'écran. */
function Toggle({
    icon,
    label,
    hint,
    on,
    disabled = false,
    onChange,
}: {
    icon: IconName;
    label: string;
    hint: string;
    on: boolean;
    disabled?: boolean;
    onChange: (on: boolean) => void;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            disabled={disabled}
            className="setting-row"
            onClick={() => onChange(!on)}
        >
            <span className="setting-icon">
                <Icon name={icon} size={20} />
            </span>
            <span className="setting-text">
                <b>{label}</b>
                <small>{hint}</small>
            </span>
            <span
                className={`toggle ${on ? "is-on" : ""}`}
                aria-hidden="true"
            />
        </button>
    );
}

/** Sons, musique et vibrations : trois réglages indépendants, gardés sur
    l'appareil. Chaque bascule se fait entendre (ou sentir) tout de suite,
    pour qu'on sache ce qu'on vient d'allumer. */
export function SoundSheet({
    onClose,
    onQuit,
}: {
    onClose: () => void;
    /** Pendant une partie : le bouton « Quitter le jeu » (le menu du bas y
        est caché, il faut une sortie). La partie reste gardée. */
    onQuit?: () => void;
}) {
    const t = useTranslations("app.profile.sound");
    const prefs = useSoundPrefs();
    const vibrates = canVibrate();
    const change = (key: SoundPref) => (on: boolean) => {
        setPref(key, on);
        if (key === "sfx" && on) sfx.tap();
        if (key === "vibrate" && on) vibrate([12, 40, 12]);
    };
    return (
        <Modal onClose={onClose} label={t("title")}>
            <div className="settings-sheet">
                <h2>{t("title")}</h2>
                <div className="setting-list">
                    <Toggle
                        icon="soundOn"
                        label={t("sfx")}
                        hint={t("sfxHint")}
                        on={prefs.sfx}
                        onChange={change("sfx")}
                    />
                    <Toggle
                        icon="music"
                        label={t("music")}
                        hint={t("musicHint")}
                        on={prefs.music}
                        onChange={change("music")}
                    />
                    <Toggle
                        icon="vibrate"
                        label={t("vibrate")}
                        hint={vibrates ? t("vibrateHint") : t("noVibrate")}
                        on={prefs.vibrate && vibrates}
                        disabled={!vibrates}
                        onChange={change("vibrate")}
                    />
                </div>
                <p className="muted small">{t("device")}</p>
                {onQuit ? (
                    <div className="settings-quit">
                        <button
                            type="button"
                            className="btn wide"
                            onClick={() => {
                                sfx.tap();
                                onQuit();
                            }}
                        >
                            {t("quit")}
                        </button>
                        <p className="muted small">{t("quitHint")}</p>
                    </div>
                ) : null}
            </div>
        </Modal>
    );
}

/** La langue : chaque langue écrite dans sa propre langue (c'est ainsi qu'on
    reconnaît la sienne), avec en dessous son nom dans la langue affichée. */
export function LanguageSheet({ onClose }: { onClose: () => void }) {
    const t = useTranslations("app.profile");
    const current = useLocale() as Locale;
    const here = new Intl.DisplayNames([current], { type: "language" });
    const nameHere = (l: string) => {
        const name = here.of(l) ?? l;
        return name.charAt(0).toLocaleUpperCase(current) + name.slice(1);
    };
    return (
        <Modal onClose={onClose} label={t("menu.language")}>
            <div className="settings-sheet">
                <h2>{t("menu.language")}</h2>
                <ul className="lang-list">
                    {routing.locales.map((l) => (
                        <li key={l}>
                            <button
                                type="button"
                                className={`lang-row ${l === current ? "is-on" : ""}`}
                                aria-current={l === current || undefined}
                                lang={l}
                                onClick={() => {
                                    sfx.tap();
                                    if (l === current) onClose();
                                    else switchLocale(l);
                                }}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    className="lang-flag"
                                    src={flagSrc(l)}
                                    alt=""
                                    width={36}
                                    height={26}
                                />
                                <span className="lang-text">
                                    <b>{localeName(l)}</b>
                                    {l !== current ? (
                                        <small lang={current}>
                                            {nameHere(l)}
                                        </small>
                                    ) : null}
                                </span>
                                {l === current ? (
                                    <Icon name="check" size={20} />
                                ) : null}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </Modal>
    );
}

/** La copie de secours : un code à copier pour emporter sa partie, et une
    case pour en restaurer une. Restaurer demande deux touchers : la partie
    en cours est remplacée. */
export function BackupSheet({ onClose }: { onClose: () => void }) {
    const t = useTranslations("app.profile.backup");
    const [code] = useState(() => exportSave());
    const [copied, setCopied] = useState(false);
    const [input, setInput] = useState("");
    const [sure, setSure] = useState(false);
    const [bad, setBad] = useState(false);
    const copy = async () => {
        sfx.tap();
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
        } catch {
            // Presse-papiers refusé : le code reste affiché, à copier à la main.
            setCopied(false);
        }
    };
    const restore = () => {
        sfx.tap();
        if (!sure) {
            setSure(true);
            return;
        }
        if (importSave(input)) window.location.reload();
        else {
            setBad(true);
            setSure(false);
        }
    };
    return (
        <Modal onClose={onClose} label={t("title")}>
            <div className="settings-sheet backup-sheet">
                <h2>{t("title")}</h2>
                <p className="muted">{t("lead")}</p>
                <label htmlFor="backup-code">{t("yours")}</label>
                <textarea
                    id="backup-code"
                    readOnly
                    rows={3}
                    value={code}
                    onFocus={(e) => e.currentTarget.select()}
                />
                <button
                    type="button"
                    className="btn primary wide"
                    onClick={copy}
                >
                    {copied ? t("copied") : t("copy")}
                </button>
                <label htmlFor="backup-input">{t("restoreLabel")}</label>
                <textarea
                    id="backup-input"
                    rows={3}
                    value={input}
                    placeholder={t("placeholder")}
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    onChange={(e) => {
                        setInput(e.target.value);
                        setBad(false);
                        setSure(false);
                    }}
                />
                {bad ? <p className="backup-bad">{t("bad")}</p> : null}
                <button
                    type="button"
                    className={`btn wide ${sure ? "danger" : ""}`}
                    disabled={!input.trim()}
                    onClick={restore}
                >
                    {sure ? t("confirm") : t("restore")}
                </button>
            </div>
        </Modal>
    );
}
