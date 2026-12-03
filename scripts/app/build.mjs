// Construit l'app mobile : `bun run app:build`.
//
// 1. `next build` avec HOLOWORLDS_APP=1 : export statique dans out/ (voir next.config.ts et src/app/layout.app.tsx).
// 2. Les images et les sons de art/ sont copiés dans out/art : en développement, la route src/app/art/[...path] les
//    sert ; l'app n'a pas de serveur, ils partent avec elle. Seuls les fichiers que le jeu charge (webp, mp3) sont
//    pris, pas les sources ni les brouillons.
// 3. `bunx cap sync` recopie out/ dans les projets android/ et ios/ s'ils existent.
//
// `--web` (`bun run web:build`, la commande de build de Vercel, vercel.json) s'arrête après l'étape 2 : le site est
// le même export statique, servi tel quel. Un `next build` ordinaire ne marcherait pas en ligne : la route des
// images ne répond qu'en développement, et le serveur de Vercel n'emporte pas le dossier art/.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const run = (cmd, args, env = {}) => {
    const r = spawnSync(cmd, args, {
        cwd: root,
        stdio: "inherit",
        env: { ...process.env, ...env },
    });
    if (r.status !== 0) process.exit(r.status ?? 1);
};

rmSync(path.join(root, "out"), { recursive: true, force: true });
run("bunx", ["next", "build"], { HOLOWORLDS_APP: "1" });

// Next note les routes du dernier build dans .next/types. Celles de l'app (« / », « /play »…) contredisent celles
// du site (« /[locale] »…), que le serveur de dev note à côté : `bun run type-check` s'y perdrait. On les retire.
rmSync(path.join(root, ".next/types"), { recursive: true, force: true });

const KEEP = new Set([".webp", ".mp3", ".png", ".svg"]);
cpSync(path.join(root, "art"), path.join(root, "out/art"), {
    recursive: true,
    filter: (src) =>
        statSync(src).isDirectory() ||
        KEEP.has(path.extname(src).toLowerCase()),
});

const size = (dir) =>
    readdirSync(dir, { withFileTypes: true }).reduce((sum, e) => {
        const p = path.join(dir, e.name);
        return sum + (e.isDirectory() ? size(p) : statSync(p).size);
    }, 0);
console.log(`\nout/ : ${(size(path.join(root, "out")) / 1e6).toFixed(1)} Mo`);

if (process.argv.includes("--web")) process.exit(0);

if (
    existsSync(path.join(root, "android")) ||
    existsSync(path.join(root, "ios"))
)
    run("bunx", ["cap", "sync"]);
else
    console.log(
        "Pas encore de projet natif : `bunx cap add android` (ou ios), voir docs/APP.md."
    );
