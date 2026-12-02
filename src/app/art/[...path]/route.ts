import { readFile } from "node:fs/promises";
import path from "node:path";

/* Les illustrations générées vivent dans art/, hors de public/ : cette route
   les sert depuis le disque, à l'adresse que donne art() (/art/…). Une image
   absente répond 404, et l'appli dessine son repli (ItemArt). */

const TYPES: Record<string, string> = {
    ".webp": "image/webp",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".avif": "image/avif",
    ".svg": "image/svg+xml",
    ".json": "application/json",
    ".ogg": "audio/ogg",
    ".opus": "audio/ogg",
    ".m4a": "audio/mp4",
    ".mp3": "audio/mpeg",
};

const missing = () => new Response(null, { status: 404 });

export const GET = async (
    _req: Request,
    { params }: { params: Promise<{ path: string[] }> }
) => {
    if (process.env.NODE_ENV !== "development") return missing();

    const rel = path.normalize((await params).path.join("/"));
    const type = TYPES[path.extname(rel).toLowerCase()];
    // Rien hors de art/, et seulement des types connus.
    if (!type || rel.startsWith("..") || path.isAbsolute(rel)) return missing();

    try {
        const body = await readFile(path.join(process.cwd(), "art", rel));
        return new Response(body, {
            headers: { "Content-Type": type, "Cache-Control": "no-cache" },
        });
    } catch {
        return missing();
    }
};
