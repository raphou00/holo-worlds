/* Où poser les boutons des niveaux sur le fond de carte dessiné de chaque
 * monde (art/worlds/map-<monde>.webp, 720 × 1680, content/worlds-art.json).
 *
 * Le chemin n'est pas au même endroit d'une image à l'autre : chaque monde a
 * donc ses dix points, relevés à l'œil sur son image, en pour cent de sa
 * largeur (x, depuis la gauche) et de sa hauteur (y, depuis le haut), du
 * niveau 1 (en haut) au niveau 10 (en bas), comme la carte se lit vers le
 * bas. La carte affiche l'image entière à ses proportions (Map.tsx, .map-path
 * dans royaume.css) : les points restent sur le chemin à toutes les largeurs.
 *
 * Une image regénérée a un autre chemin : relever ses points à nouveau. Un
 * monde sans points (ou sans image) prend le serpentin par défaut. */
import { WORLDS } from "@/lib/game/content/cascade.js";

export type Point = [x: number, y: number];

export const WORLD_PATHS: Record<string, Point[]> = {};

/** Le serpentin par défaut : de haut en bas, de gauche à droite et retour. */
const fallback: Point[] = Array.from({ length: WORLDS.size }, (_, k) => [
    Math.round(50 + Math.sin(k * 0.9) * 26),
    Math.round(7 + (86 * k) / (WORLDS.size - 1)),
]);

/** Les points du monde, un par niveau ; le serpentin si la liste ne colle pas. */
export function pathOf(id: string): Point[] {
    const p = WORLD_PATHS[id];
    return p && p.length === WORLDS.size ? p : fallback;
}
