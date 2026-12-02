// Les captures d'écran pour les stores : `bun run app:shots` (après `bun run app:build`).
//
// Sert le dossier out/ (l'app exportée) sur un port local, y pose une partie déjà bien avancée (collection garnie,
// album entamé) et photographie six écrans dans les trois langues, au format des
// stores : 1290 × 2796 (iPhone 6,7 pouces, accepté aussi par Google Play). Résultat : store/screenshots/<langue>/.
//
// Rien n'est truqué : ce sont les vrais écrans de l'app, avec une sauvegarde préparée.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const root = path.resolve(import.meta.dirname, "../..");
const out = path.join(root, "out");
if (!existsSync(path.join(out, "index.html"))) {
    console.error("out/ manque : lance d'abord `bun run app:build`.");
    process.exit(1);
}

const TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".txt": "text/plain",
    ".webp": "image/webp",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".mp3": "audio/mpeg",
    ".woff2": "font/woff2",
    ".ico": "image/x-icon",
};
const server = createServer((req, res) => {
    let file = path.join(
        out,
        decodeURIComponent(new URL(req.url, "http://x").pathname)
    );
    if (existsSync(file) && statSync(file).isDirectory())
        file = path.join(file, "index.html");
    if (!file.startsWith(out) || !existsSync(file)) {
        res.writeHead(404).end();
        return;
    }
    res.writeHead(200, {
        "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
    });
    res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

/* La partie préparée : les objets viennent du catalogue lui-même (les clés de messages/game.fr.json), un sur deux
   trouvé, quelques doublons. */
const items = Object.keys(
    JSON.parse(readFileSync(path.join(root, "messages/game.fr.json"), "utf8"))
        .content.items
);
const inv = Object.fromEntries(
    items
        .filter((_, i) => i % 2 === 0 || i % 7 === 0)
        .map((id, i) => [id, i % 5 === 0 ? 3 : 1])
);

// L'album de la saison en cours : onze de ses vingt objets déjà trouvés (les règles elles-mêmes disent lesquels).
const S = (await import("../../src/lib/game/season.js")).default;
const found = S.featured(S.idAt(Date.now())).filter(
    (_, i) => i % 2 === 0 || i === 5
);

const prepare = async (page, patch) => {
    await page.evaluate(
        ({ inv, found, patch }) => {
            const s = JSON.parse(localStorage.getItem("holoworlds:save"));
            s.balance = 1284000;
            s.name = "Lou";
            s.prog.inv = inv;
            s.prog.xp = 5200;
            s.prog.pile = ["ocean", "gift", "candy", "toy"];
            const season = s.prog.season ?? { id: 1, found: [], claimed: [] };
            s.prog.season = { ...season, found, claimed: [5] };
            s.prog.cz = { level: 12, bulbs: 3 };
            patch && Object.assign(s.prog, patch);
            localStorage.setItem("holoworlds:save", JSON.stringify(s));
            localStorage.setItem("holoworlds:cascade-help", "1");
        },
        { inv, found, patch }
    );
};

/* Le robot des captures : un échange qui forme un groupe, lu dans la sauvegarde (les mêmes règles que
   src/lib/game/cascade.js, recopiées ici parce que la fonction tourne dans la page). */
const findMove = () => {
    const g = JSON.parse(localStorage.getItem("holoworlds:save")).prog.cascade;
    if (!g || g.over) return null;
    const W = 7,
        H = 6,
        N = 42;
    const nb = (i) => {
        const r = Math.floor(i / W),
            c = i % W,
            o = [];
        if (c > 0) o.push(i - 1);
        if (c < W - 1) o.push(i + 1);
        if (r > 0) o.push(i - W);
        if (r < H - 1) o.push(i + W);
        return o;
    };
    // Seuls les fruits (0 et plus) forment un groupe : les bonus, la clé et les caisses sont négatifs.
    const groups = (bd) => {
        const seen = new Uint8Array(N);
        for (let i = 0; i < N; i++) {
            const k = bd[i];
            if (seen[i] || k === null || k < 0) continue;
            const q = [i];
            seen[i] = 1;
            for (let x = 0; x < q.length; x++)
                for (const j of nb(q[x]))
                    if (!seen[j] && bd[j] === k) {
                        seen[j] = 1;
                        q.push(j);
                    }
            if (q.length >= 4) return true;
        }
        return false;
    };
    const fixed = (i) =>
        g.board[i] === null ||
        g.board[i] === -1 ||
        g.board[i] === -3 ||
        g.cage[i];
    for (let i = 0; i < N; i++)
        for (const j of nb(i)) {
            if (j <= i || fixed(i) || fixed(j) || g.board[i] === g.board[j])
                continue;
            const t = g.board.slice();
            [t[i], t[j]] = [t[j], t[i]];
            if (groups(t)) return [i, j];
        }
    return null;
};

// CHROMIUM_PATH : un Chromium déjà installé, si celui de Playwright n'est pas là (sinon `bunx playwright install`).
const browser = await chromium.launch(
    process.env.CHROMIUM_PATH
        ? { executablePath: process.env.CHROMIUM_PATH }
        : {}
);
for (const lang of ["fr", "en", "de"]) {
    const dir = path.join(root, "store/screenshots", lang);
    mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({
        viewport: { width: 430, height: 932 },
        deviceScaleFactor: 3,
    });
    const page = await ctx.newPage();
    await page.addInitScript(
        (l) => localStorage.setItem("holoworlds:locale", l),
        lang
    );
    const go = async (url, ms = 3500) => {
        await page.goto(base + url, { waitUntil: "networkidle" });
        await page.waitForTimeout(ms);
    };
    const shot = (name) =>
        page.screenshot({
            path: path.join(dir, `${name}.jpg`),
            type: "jpeg",
            quality: 88,
        });

    await go("/");
    await prepare(page);
    await go("/");
    await shot("1-accueil");

    // Une vraie partie, jouée par un petit robot : la capture du plateau après quelques tours, puis celle du bilan.
    await go("/play/", 6000);
    const start = page.locator(".cz-card .btn.primary");
    if (await start.count()) await start.click();
    await page.waitForTimeout(2500);
    let played = 0;
    for (let turn = 0; turn < 600; turn++) {
        if (await page.locator(".cz-card.is-end").count()) break;
        const more = page.locator(".cz-bonus .btn");
        if (await more.count()) {
            await more.click();
            await page.waitForTimeout(800);
            continue;
        }
        const move = await page.evaluate(findMove);
        if (!move) {
            await page.waitForTimeout(1200);
            continue;
        }
        await page.locator(".cz-cell").nth(move[0]).click();
        await page.waitForTimeout(120);
        await page.locator(".cz-cell").nth(move[1]).click();
        played += 1;
        await page.waitForTimeout(2600);
        // Après quelques coups : des cases allumées, la barre de l'objectif qui avance.
        if (played === 4) await shot("2-cascade");
    }
    await page.waitForTimeout(3000);
    await shot("3-fin-de-partie");

    await ctx.close();
    console.log(`${lang} : 3 captures dans store/screenshots/${lang}/`);
}
await browser.close();
server.close();
