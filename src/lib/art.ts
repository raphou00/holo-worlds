/* Racine des illustrations générées : /art, que src/app/art/[...path]/route.ts
 * sert depuis le dossier art/ (Holo Worlds tourne en local, sans CDN). */
export const ART_URL = "/art";

/** `art("items/yacht.webp")` → l'adresse de l'image. */
export const art = (path: string): string => `${ART_URL}/${path}`;

/** L'origine d'un CDN à autoriser dans la CSP : aucune, les images sont
    servies par le site lui-même. */
export const ART_ORIGIN = "";
