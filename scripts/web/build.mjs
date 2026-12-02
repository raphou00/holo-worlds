// Version web autonome du jeu, pour l'essayer dans un navigateur sans rien installer : `bun scripts/web/build.mjs`.
//
// L'export de Next (bun run app:build) suppose d'être servi à la racine d'un domaine (/_next/…, /art/…) et change
// de chemin à chaque vue. Une page hébergée dans un sous-dossier ou un cadre (une page Claude, GitHub Pages…) ne
// le permet pas. Ici, Bun empaquette l'appli en un seul script, sans Next : la navigation vit en mémoire
// (navigation.tsx), next-intl devient use-intl, et toutes les adresses sont relatives. Sortie : web/.
import {
    cpSync,
    existsSync,
    mkdirSync,
    readFileSync,
    rmSync,
    statSync,
    writeFileSync,
} from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const out = path.join(root, "web");
const here = (f) => path.join(import.meta.dirname, f);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// Les images du décor présentes (comme src/lib/ui-art.ts).
const { UI_ART_SLOTS } = await import(
    path.join(root, "src/components/app/uiArtSlots.ts")
);
const uiArt = [...new Set(UI_ART_SLOTS.flatMap(([, list]) => list))].filter(
    (f) => existsSync(path.join(root, "art", `${f}.webp`))
);

const swap = {
    name: "holoworlds-web",
    setup(b) {
        b.onResolve({ filter: /^@\/i18n\/navigation$/ }, () => ({
            path: here("navigation.tsx"),
        }));
        b.onResolve({ filter: /^@\/lib\/art$/ }, () => ({
            path: here("art.ts"),
        }));
        b.onResolve({ filter: /^next-intl$/ }, () => ({
            path: here("next-intl.ts"),
        }));
    },
};

const r = await Bun.build({
    entrypoints: [here("entry.tsx")],
    outdir: out,
    naming: "app.[ext]",
    target: "browser",
    minify: true,
    plugins: [swap],
    define: {
        UI_ART: JSON.stringify(uiArt),
        "process.env.NODE_ENV": '"production"',
    },
});
if (!r.success) {
    for (const l of r.logs) console.error(l);
    process.exit(1);
}

// Les styles, dans l'ordre du layout, avec des adresses relatives.
const css = ["base.css", "app.css", "royaume.css"]
    .map((f) => readFileSync(path.join(root, "src/styles", f), "utf8"))
    .join("\n")
    .replaceAll('url("/', 'url("')
    .replaceAll("url('/", "url('")
    .replaceAll("url(/", "url(");
writeFileSync(path.join(out, "app.css"), css);
// Les drapeaux du sélecteur de langue (src/lib/i18n/catalog.ts) : adresse relative aussi.
const js = path.join(out, "app.js");
writeFileSync(
    js,
    readFileSync(js, "utf8")
        .replaceAll("`/assets/flags/", "`assets/flags/")
        .replaceAll('"/assets/flags/', '"assets/flags/')
);

writeFileSync(
    path.join(out, "index.html"),
    `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#3a8ff0">
<title>Holo Worlds</title>
<link rel="icon" href="favicon.png">
<link rel="stylesheet" href="app.css">
</head>
<body>
<div id="root"></div>
<script type="module" src="app.js"></script>
</body>
</html>
`
);

for (const d of ["fonts", "assets"])
    cpSync(path.join(root, "public", d), path.join(out, d), {
        recursive: true,
    });
cpSync(path.join(root, "public/favicon.png"), path.join(out, "favicon.png"));
const KEEP = new Set([".webp", ".mp3", ".png", ".svg"]);
cpSync(path.join(root, "art"), path.join(out, "art"), {
    recursive: true,
    filter: (s) =>
        statSync(s).isDirectory() || KEEP.has(path.extname(s).toLowerCase()),
});
console.log(
    "web/ prêt : ouvrir web/index.html par un serveur de fichiers (bunx serve web)."
);
