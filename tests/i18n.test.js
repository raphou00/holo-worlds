import { test } from "vitest";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createTranslator } from "use-intl/core";
import fr from "../messages/fr.json";
import en from "../messages/en.json";
import gameFr from "../messages/game.fr.json";
import gameEn from "../messages/game.en.json";
import de from "../messages/de.json";
import gameDe from "../messages/game.de.json";

/* Aucun texte n'est écrit en dur dans le code : tout passe par une clé et
   vit dans messages/. Une clé absente ne casse rien à l'exécution (elle
   s'affiche telle quelle) : c'est donc ici qu'on l'attrape, comme un texte
   français oublié au milieu du code. */

const ROOT = path.join(import.meta.dirname, "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");

const leaves = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([k, v]) =>
        typeof v === "object"
            ? leaves(v, `${prefix}${k}.`)
            : [[`${prefix}${k}`, v]]
    );

// Les arguments d'un message ICU : `{n}`, `{count, plural, …}`.
const vars = (text) =>
    new Set([...text.matchAll(/\{(\w+)\s*[,}]/g)].map((m) => m[1]));

// Chaque langue est comparée au français, qui fait foi.
const PAIRS = [
    ["messages/fr.json et en.json", fr, en],
    ["messages/fr.json et de.json", fr, de],
    ["messages/game.fr.json et game.en.json", gameFr, gameEn],
    ["messages/game.fr.json et game.de.json", gameFr, gameDe],
];

test("toutes les langues ont exactement les mêmes clés", () => {
    for (const [name, a, b] of PAIRS) {
        assert.deepEqual(
            leaves(b)
                .map(([k]) => k)
                .sort(),
            leaves(a)
                .map(([k]) => k)
                .sort(),
            name
        );
    }
});

test("chaque message se lit, dans chaque langue", () => {
    for (const [locale, messages] of [
        ["fr", fr],
        ["en", en],
        ["de", de],
        ["fr", gameFr],
        ["en", gameEn],
        ["de", gameDe],
    ]) {
        const errors = [];
        const t = createTranslator({
            locale,
            messages,
            onError: (e) => errors.push(e.message),
        });
        for (const [key, text] of leaves(messages)) {
            // Toute variable reçoit une valeur et toute balise une fonction.
            const values = {};
            for (const name of vars(text)) values[name] = 1;
            for (const [, tag] of text.matchAll(/<(\w+)>/g))
                values[tag] = (chunks) => chunks;
            t.markup(key, values);
        }
        assert.deepEqual(errors, [], locale);
    }
});

test("chaque traduction garde les variables du français", () => {
    for (const [name, a, b] of PAIRS) {
        const other = Object.fromEntries(leaves(b));
        for (const [key, text] of leaves(a))
            assert.deepEqual(vars(other[key]), vars(text), `${name} : ${key}`);
    }
});

const sources = (dir) =>
    fs
        .readdirSync(path.join(ROOT, dir), { recursive: true })
        .filter((f) => /\.(js|ts|tsx)$/.test(f) && !/\.test\.ts$/.test(f))
        .map((f) => path.join(dir, f));

// Les commentaires restent en français (voir CLAUDE.md) : on les retire avant de chercher.
const withoutComments = (src) =>
    src
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/(^|[\s;,{}()])\/\/.*$/gm, "$1");

test("chaque clé citée dans le code existe", () => {
    const keys = new Set(leaves(gameFr).map(([k]) => k));
    const missing = [];
    for (const file of sources("src/lib")) {
        const src = withoutComments(read(file));
        // Une clé est une chaîne qui commence par son espace de noms : `content.sets.map(…)` n'en est pas une.
        for (const m of src.matchAll(
            /(?<=["'`]|· )(?:content|api|ledger)\.[\w.-]*\w/g
        )) {
            // `content.roulette.${type}` : la fin de la clé est calculée, on ne la vérifie pas ici.
            if (/^\.?\$\{/.test(src.slice(m.index + m[0].length))) continue;
            if (!keys.has(m[0])) missing.push(`${file} : ${m[0]}`);
        }
    }
    assert.deepEqual(missing, []);
});

/* Les noms que l'écran fabrique à partir des mondes (content/cascade.js) :
   la série (carte, accueil), les six objets du plateau (objectif « récolte »)
   et, hors fruits, les trois objets bonus (« Un {item} ! »). Les bonus des
   fruits sont des dessins sans nom dans content.items : leurs phrases sont à
   part (app.cascade.made, fired, special). Le 4 décembre 2026, l'écran
   cherchait quand même « content.items.special-basket » : MISSING_MESSAGE. */
test("chaque monde a ses noms dans chaque langue", async () => {
    const { WORLDS } = await import("../src/lib/game/content/cascade.js");
    const item = (image) => image.replace(/^.*\//, "").replace(/\.webp$/, "");
    for (const [lang, game] of [
        ["fr", gameFr],
        ["en", gameEn],
        ["de", gameDe],
    ]) {
        const keys = new Set(leaves(game).map(([k]) => k));
        const missing = [];
        for (const w of WORLDS.list) {
            const wanted = [
                `content.series.${w.id}`,
                ...w.symbols.map((s) => `content.items.${s.image}`),
                ...(w.id === "fruits"
                    ? []
                    : Object.values(w.specials).map(
                          (s) => `content.items.${item(s)}`
                      )),
            ];
            missing.push(...wanted.filter((k) => !keys.has(k)));
        }
        assert.deepEqual(missing, [], lang);
    }
    const app = new Set(leaves(fr).map(([k]) => k));
    for (const k of ["basket", "dragon", "gold"])
        for (const g of ["special", "made", "fired", "firedItem"])
            assert.ok(app.has(`app.cascade.${g}.${k}`), `${g}.${k}`);
});

/* Le français s'écrit dans messages/, pas dans le code. Le test cherche les
   lettres accentuées hors commentaires : un texte français sans accent passe
   entre les mailles, mais il est rare qu'une phrase entière n'en ait aucun. */
test("aucun texte français dans le code", () => {
    const found = [];
    for (const file of sources("src")) {
        withoutComments(read(file))
            .split("\n")
            .forEach((line, i) => {
                if (/[À-ÖØ-öø-ÿŒœ]/.test(line))
                    found.push(`${file}:${i + 1} ${line.trim().slice(0, 80)}`);
            });
    }
    assert.deepEqual(found, []);
});
