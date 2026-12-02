/* Remplace src/lib/art.ts dans la version web autonome : les images sont à
 * côté de index.html, chemin relatif (la page n'est pas servie à la racine). */
export const ART_URL = "art";
export const art = (path: string): string => `${ART_URL}/${path}`;
export const ART_ORIGIN = "";
