/* Holo Worlds : les icônes de jeu, dessinées en SVG dans l'esprit du menu
 * de l'ancien Pounwin (branche pounwin-save-3, src/game/markup.ts) : deux
 * tons pleins (--a, la couleur ; --b, son ombre), un vernis dégradé par-dessus
 * et un petit reflet blanc en haut à gauche. Pas d'images : elles restent
 * nettes à toutes les tailles et ne pèsent rien.
 *
 * Les symboles vivent une seule fois dans la page (GameSprite, monté par
 * App.tsx) ; chaque icône n'est qu'un <use>. Les couleurs viennent de la
 * feuille de style (.gi-home, .gi-crate… dans royaume.css), ce qui permet de
 * les éteindre ou de les allumer sans toucher au dessin. */

export type GameIconName =
    | "home"
    | "album"
    | "crate"
    | "bag"
    | "quest"
    | "gift"
    | "free"
    | "trophy"
    | "gear"
    | "star"
    | "crown";

/** Le vernis et le reflet, posés sur une forme : `d` est le chemin de la forme. */
const gloss = (d: string) =>
    `<path fill="url(#gi-gloss)" d="${d}" style="opacity:var(--h)"/>`;
const shine = (cx: number, cy: number, rx: number, ry: number, rot: number) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="url(#gi-shine)" style="opacity:var(--h)"/>`;

const BAG =
    "M4.3 8.2h15.4l-1.4 12.1a1.6 1.6 0 0 1-1.6 1.4H7.3a1.6 1.6 0 0 1-1.6-1.4z";
const QUEST =
    "M6 2.8h12a1.2 1.2 0 0 1 1.2 1.2v17.4L12 17.3l-7.2 4.1V4A1.2 1.2 0 0 1 6 2.8z";
const LID = "M2.5 7A2.5 2.5 0 0 1 5 4.5h14A2.5 2.5 0 0 1 21.5 7v4h-19z";
const CUP = "M7 2.8h10v5.8a5 5 0 0 1-10 0z";
const GIFT_BOX =
    "M4.5 11.5h15v8.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5z";
const GIFT_LID = "M3 8.2A1.2 1.2 0 0 1 4.2 7h15.6A1.2 1.2 0 0 1 21 8.2v3.3H3z";
const STAR =
    "M12 1.8l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.4l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z";
const CROWN = "M2.6 8.2l4.6 3.9L12 4.2l4.8 7.9 4.6-3.9-1.8 10.6H4.4z";
const GEAR =
    "M10.2 2.5h3.6l.5 2.6 1.9.8 2.2-1.5 2.5 2.5-1.5 2.2.8 1.9 2.6.5v3.6l-2.6.5-.8 1.9 1.5 2.2-2.5 2.5-2.2-1.5-1.9.8-.5 2.6h-3.6l-.5-2.6-1.9-.8-2.2 1.5-2.5-2.5 1.5-2.2-.8-1.9-2.6-.5v-3.6l2.6-.5.8-1.9-1.5-2.2 2.5-2.5 2.2 1.5 1.9-.8z";

const SYMBOLS: Record<GameIconName, string> = {
    // Accueil : une maison toute simple posée sur l'herbe (le château
    // d'avant était trop détaillé à cette taille). Un toit rouge arrondi,
    // une cheminée, des murs crème, une porte en arc et deux fenêtres
    // allumées. Les formes pleines ont un contour brun (--o), comme les
    // objets du jeu.
    home: `<path fill="var(--g)" d="M1.4 21.2c0-1 1-1.7 2.2-1.7h16.8c1.2 0 2.2.7 2.2 1.7 0 .8-.6 1.3-1.4 1.3H2.8c-.8 0-1.4-.5-1.4-1.3z"/>
        <g stroke="var(--o)" stroke-width=".9" stroke-linejoin="round">
            <path fill="var(--c)" d="M15.4 4.6h3v5.6h-3z"/>
            <path fill="var(--a)" d="M4.6 10.6h14.8v10.2H4.6z"/>
            <path fill="var(--s)" d="M2.2 11.4 10.9 3.9a1.7 1.7 0 0 1 2.2 0l8.7 7.5c.7.6.3 1.6-.6 1.6H2.8c-.9 0-1.3-1-.6-1.6z"/>
            <path fill="var(--b)" d="M10 20.8v-4.3a2 2 0 0 1 4 0v4.3z"/>
            <rect fill="var(--w)" stroke-width=".7" x="5.9" y="14.5" width="2.8" height="2.8" rx=".6"/>
            <rect fill="var(--w)" stroke-width=".7" x="15.3" y="14.5" width="2.8" height="2.8" rx=".6"/>
        </g>
        ${gloss("M4.6 10.6h14.8v10.2H4.6z")}
        ${gloss("M2.2 11.4 10.9 3.9a1.7 1.7 0 0 1 2.2 0l8.7 7.5c.7.6.3 1.6-.6 1.6H2.8c-.9 0-1.3-1-.6-1.6z")}
        <circle fill="var(--k)" cx="13" cy="18.8" r=".5"/>
        ${shine(8.2, 7.6, 2.4, 0.7, -40)}`,
    // Collection : un album ouvert sur une étoile.
    album: `<rect fill="var(--b)" x="2.4" y="5.6" width="10.6" height="14.6" rx="2" transform="rotate(-10 7.7 12.9)"/>
        <rect fill="var(--a)" x="9.4" y="3.4" width="12" height="16.6" rx="2"/>${gloss("M11.4 3.4h8a2 2 0 0 1 2 2v12.6a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V5.4a2 2 0 0 1 2-2z")}
        <path fill="var(--s)" d="m15.4 7.4 1.4 2.7 3 .5-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.5z"/>${shine(12.7, 5.9, 2.2, 0.8, -20)}`,
    // Boîtes : une caisse au couvercle bombé, une serrure dorée.
    crate: `<path fill="var(--b)" d="M3.5 10h17v8.5a2.5 2.5 0 0 1-2.5 2.5H6a2.5 2.5 0 0 1-2.5-2.5z"/>
        <path fill="var(--a)" d="${LID}"/>${gloss(LID)}
        <rect fill="var(--s)" x="10" y="8.6" width="4" height="5" rx="1.2"/>${shine(7, 6.6, 2.6, 0.8, -10)}`,
    // Boutique : un sac.
    bag: `<path d="M8.6 9.6V7a3.4 3.4 0 0 1 6.8 0v2.6" fill="none" stroke="var(--b)" stroke-width="2" stroke-linecap="round"/>
        <path fill="var(--a)" d="${BAG}"/>${gloss(BAG)}
        <path fill="var(--b)" d="M5.2 15.6h13.6l-.5 4.7a1.6 1.6 0 0 1-1.6 1.4H7.3a1.6 1.6 0 0 1-1.6-1.4z"/>
        <circle fill="var(--s)" cx="12" cy="15.6" r="1.6"/>${shine(8, 10.8, 2.4, 0.9, -14)}`,
    // Marché : un étal, auvent rayé, comptoir.
    // Missions : un fanion coché.
    quest: `<path fill="var(--a)" d="${QUEST}"/>${gloss(QUEST)}
        <path d="m8.4 9.6 2.5 2.5 4.7-4.8" fill="none" stroke="var(--s)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>${shine(8.4, 5.3, 2.2, 0.8, -16)}`,
    // Cadeau du jour : un paquet et son nœud.
    gift: `<path fill="var(--a)" d="${GIFT_BOX}"/>${gloss(GIFT_BOX)}
        <path fill="var(--a)" d="${GIFT_LID}"/><path fill="var(--b)" d="M4.5 11.5h15v1.4h-15z"/>
        <rect fill="var(--s)" x="10.6" y="7" width="2.8" height="14.5"/>
        <path fill="var(--s)" d="M12 7c-1.6-3.6-6.2-4-6.2-1.4C5.8 7.4 9.6 7.4 12 7zm0 0c1.6-3.6 6.2-4 6.2-1.4 0 1.8-3.8 1.8-6.2 1.4z"/>
        ${shine(6.4, 8.6, 1.8, 0.6, -10)}`,
    // Boîte gratuite : la caisse et une petite horloge.
    free: `<path fill="var(--b)" d="M2.5 11h15v8a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 19z"/>
        <path fill="var(--a)" d="M1.5 8.5A2.5 2.5 0 0 1 4 6h12a2.5 2.5 0 0 1 2.5 2.5V12h-17z"/>${gloss("M1.5 8.5A2.5 2.5 0 0 1 4 6h12a2.5 2.5 0 0 1 2.5 2.5V12h-17z")}
        <circle fill="#fff" cx="17.5" cy="7" r="5.2"/><circle fill="none" stroke="var(--s)" stroke-width="1.8" cx="17.5" cy="7" r="4.4"/>
        <path d="M17.5 4.6V7l1.7 1.2" fill="none" stroke="var(--b)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    // Séries : une coupe.
    trophy: `<path d="M7.2 5H4c0 3.1 1.7 4.8 3.8 5M16.8 5H20c0 3.1-1.7 4.8-3.8 5" fill="none" stroke="var(--b)" stroke-width="1.9" stroke-linecap="round"/>
        <path fill="var(--b)" d="M10.4 13.4h3.2l.7 3.8H9.7z"/>
        <path fill="var(--a)" d="${CUP}"/>${gloss(CUP)}
        <rect fill="var(--a)" x="6.8" y="16.8" width="10.4" height="4" rx="1.3"/>
        <path fill="var(--s)" d="m12 4.8.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3z"/>${shine(9.4, 5.4, 1.8, 0.9, -14)}`,
    // Réglages : un engrenage.
    gear: `<path fill="var(--a)" d="${GEAR}"/>${gloss(GEAR)}
        <circle fill="var(--b)" cx="12" cy="12" r="3.6"/><circle fill="var(--s)" cx="12" cy="12" r="1.6"/>${shine(8.2, 6.8, 1.8, 0.7, -40)}`,
    // Profil : une couronne et ses pierres.
    crown: `<path fill="var(--a)" stroke="var(--b)" stroke-width="1" stroke-linejoin="round" d="${CROWN}"/>${gloss(CROWN)}
        <rect fill="var(--b)" x="4.2" y="17.4" width="15.6" height="3.4" rx="1.2"/>
        <circle fill="var(--s)" cx="12" cy="19.1" r="1.1"/><circle fill="var(--s)" cx="7.6" cy="19.1" r=".8"/><circle fill="var(--s)" cx="16.4" cy="19.1" r=".8"/>
        <circle fill="var(--a)" stroke="var(--b)" stroke-width=".8" cx="2.6" cy="7.6" r="1.3"/><circle fill="var(--a)" stroke="var(--b)" stroke-width=".8" cx="12" cy="3.6" r="1.3"/><circle fill="var(--a)" stroke="var(--b)" stroke-width=".8" cx="21.4" cy="7.6" r="1.3"/>
        ${shine(8, 12.4, 1.8, 0.6, -40)}`,
    // Le niveau : une grosse étoile dorée (le chiffre est écrit par-dessus).
    star: `<path fill="var(--a)" stroke="var(--b)" stroke-width="1.4" stroke-linejoin="round" d="${STAR}"/>${gloss(STAR)}${shine(9.2, 7.6, 1.8, 0.7, -30)}`,
};

/** Les symboles, une seule fois dans la page. */
export function GameSprite() {
    const defs = `<defs>
        <linearGradient id="gi-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
        <linearGradient id="gi-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
    </defs>`;
    const symbols = Object.entries(SYMBOLS)
        .map(
            ([id, body]) =>
                `<symbol id="gi-${id}" viewBox="0 0 24 24">${body}</symbol>`
        )
        .join("");
    return (
        <svg
            className="gi-sprite"
            aria-hidden="true"
            focusable="false"
            width="0"
            height="0"
            style={{ position: "absolute" }}
            // Du SVG écrit ici même, pas une donnée venue de l'extérieur.
            dangerouslySetInnerHTML={{ __html: defs + symbols }}
        />
    );
}

/** Une icône de jeu ; sa taille vient de `size` ou de la feuille de style. */
export function GameIcon({
    name,
    size,
    className = "",
}: {
    name: GameIconName;
    size?: number;
    className?: string;
}) {
    return (
        <svg
            className={`gi gi-${name} ${className}`}
            viewBox="0 0 24 24"
            width={size}
            height={size}
            aria-hidden="true"
            focusable="false"
        >
            <use href={`#gi-${name}`} />
        </svg>
    );
}
