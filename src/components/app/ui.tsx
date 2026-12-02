"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { art } from "@/lib/art";
import { ITEM_ART } from "@/lib/game/content/boxes.js";
import { Icon } from "./icons";

/* Petites briques partagées par les vues de l'appli. */

/** Une fenêtre posée sur l'appli : en bas de l'écran sur téléphone, au centre
    ailleurs. Échap ou un clic à côté la ferment, si `onClose` est donné. */
export function Modal({
    children,
    onClose,
    wide = false,
    label,
}: {
    children: ReactNode;
    onClose?: () => void;
    wide?: boolean;
    label?: string;
}) {
    const t = useTranslations("app");
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const d = ref.current;
        if (d && !d.open) d.showModal();
    }, []);
    return (
        <dialog
            ref={ref}
            className={`modal ${wide ? "is-wide" : ""}`}
            aria-label={label}
            onCancel={(e) => {
                e.preventDefault();
                onClose?.();
            }}
            onClick={(e) => {
                if (e.target === ref.current) onClose?.();
            }}
        >
            <div className="sheet">
                {onClose ? (
                    <button
                        type="button"
                        className="sheet-close icon-btn"
                        onClick={onClose}
                        aria-label={t("close")}
                    >
                        <Icon name="close" />
                    </button>
                ) : null}
                {children}
            </div>
        </dialog>
    );
}

/** L'avatar du joueur : un objet de sa collection (art/kids/<id>.webp sur
    Holo Worlds). Sans objet choisi, ou si l'image manque, l'icône
    d'avatar dessinée ici (AvatarIcon) : une silhouette blanche sur un disque
    bleu, ni garçon ni fille, ni couleur de peau, pour que chacun puisse s'y
    reconnaître. Plus d'image de mascotte : un dessin vectoriel reste net à
    toutes les tailles et ne se charge pas. */
export function Avatar({
    id,
    size = 40,
}: {
    id: string | null;
    size?: number;
}) {
    const [broken, setBroken] = useState(false);
    const src = id ? art(`${ITEM_ART}/${id}.webp`) : null;
    return (
        <span
            className={`avatar ${src && !broken ? "" : "is-icon"}`}
            style={{ width: size, height: size }}
        >
            {src && !broken ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    key={src}
                    src={src}
                    alt=""
                    width={size}
                    height={size}
                    onError={() => setBroken(true)}
                />
            ) : (
                <AvatarIcon />
            )}
        </span>
    );
}

/** L'icône d'avatar par défaut, dans le style des icônes de jeu
    (GameIcons.tsx) : deux tons, un vernis et un reflet. Le disque bleu
    remplit tout le rond ; la tête et les épaules, blanches et ombrées de
    bleu pâle, sont coupées par le bord du rond comme sur une photo. */
export function AvatarIcon() {
    const u = useId();
    return (
        <svg viewBox="0 0 48 48" aria-hidden="true" className="avatar-icon">
            <defs>
                <linearGradient id={`${u}bg`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#7cc4ff" />
                    <stop offset="1" stopColor="#2a62cc" />
                </linearGradient>
                <linearGradient id={`${u}fg`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="1" stopColor="#cfe3ff" />
                </linearGradient>
            </defs>
            <rect width="48" height="48" fill={`url(#${u}bg)`} />
            <ellipse cx="17" cy="9" rx="16" ry="7" fill="#fff" opacity=".18" />
            {/* Les épaules, puis la tête, chacune avec son ombre dessous. */}
            <path
                d="M7 50c0-10.5 7.6-16.5 17-16.5S41 39.5 41 50z"
                fill="#1d4aa0"
                opacity=".35"
                transform="translate(0 2)"
            />
            <path
                d="M7 50c0-10.5 7.6-16.5 17-16.5S41 39.5 41 50z"
                fill={`url(#${u}fg)`}
            />
            <circle cx="24" cy="21" r="9.5" fill="#1d4aa0" opacity=".35" />
            <circle cx="24" cy="19.5" r="9.5" fill={`url(#${u}fg)`} />
            <ellipse
                cx="20.3"
                cy="15.2"
                rx="3.6"
                ry="2"
                transform="rotate(-30 20.3 15.2)"
                fill="#fff"
            />
        </svg>
    );
}

/* L'étoile du niveau : une étoile dodue aux pointes arrondies (un trait
   épais de la couleur du contour, puis la même étoile pleine par-dessus),
   un biseau plus clair au milieu, sans reflet blanc. Les points sont
   calculés une fois : cinq pointes, rayon 25, creux à 13, centre un peu
   bas pour que l'étoile paraisse posée au milieu de sa case. */
const starPoints = (cx: number, cy: number, R: number, r: number) =>
    Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const d = i % 2 ? r : R;
        return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
    }).join(" ");
const STAR_OUT = starPoints(30, 32, 25, 13);
const STAR_IN = starPoints(30, 32.5, 15.5, 8.2);

/** Le niveau dans son étoile (barre de l'accueil, carte du profil). */
export function LevelStar({
    level,
    size = 56,
}: {
    level: number;
    size?: number;
}) {
    const u = useId();
    return (
        <span
            className="level-star"
            style={{ width: size, height: size, fontSize: size * 0.36 }}
        >
            <svg viewBox="0 0 60 60" aria-hidden="true">
                <defs>
                    <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#ffe45c" />
                        <stop offset="1" stopColor="#ffa514" />
                    </linearGradient>
                </defs>
                <polygon
                    points={STAR_OUT}
                    fill="#9a4d00"
                    stroke="#9a4d00"
                    strokeWidth="8"
                    strokeLinejoin="round"
                    transform="translate(0 2.5)"
                />
                <polygon
                    points={STAR_OUT}
                    fill="#b8620a"
                    stroke="#b8620a"
                    strokeWidth="8"
                    strokeLinejoin="round"
                />
                <polygon
                    points={STAR_OUT}
                    fill={`url(#${u}s)`}
                    stroke={`url(#${u}s)`}
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                />
                <polygon
                    points={STAR_IN}
                    fill="#ffd23f"
                    stroke="#ffd23f"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    opacity=".9"
                />
            </svg>
            <b>{level}</b>
        </span>
    );
}

/** L'XP gagnée vers le niveau suivant : une jauge verte vernie dans un rail
    bleu nuit, le compte au milieu. À zéro, pas de pastille verte. */
export function XpBar({ into, need }: { into: number; need: number }) {
    const t = useTranslations("app.lobby");
    const p = need > 0 ? Math.min(100, (into / need) * 100) : 0;
    return (
        <span className="xp-bar">
            {p > 0 ? <i style={{ width: `${p}%` }} /> : null}
            <span className="xp-text">
                {t("xp", { into: Math.floor(into), need })}
            </span>
        </span>
    );
}
