import { test } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import B from "../src/lib/game/boxes.js";
import { ITEM_CONTENT } from "../src/lib/game/content/boxes.js";
import { render } from "../scripts/items/doc.ts";

const art = JSON.parse(readFileSync(ITEM_CONTENT, "utf8"));
const fr = JSON.parse(readFileSync("messages/game.fr.json", "utf8")).content;

test("chaque objet a une description pour générer son image, et rien de plus", () => {
    const ids = art.items.map((i) => i.id);
    assert.deepEqual([...ids].sort(), B.ITEMS.map((it) => it.id).sort());
    for (const i of art.items) assert.ok(i.scene.length > 10, i.id);
    assert.ok(art.template.includes("{scene}"));
});

test("chaque objet, boîte et série a son nom", () => {
    for (const it of B.ITEMS) assert.ok(fr.items[it.id], it.id);
    for (const b of B.BOXES) assert.ok(fr.boxes[b.id], b.id);
    for (const s of B.SERIES) assert.ok(fr.series[s.id], s.id);
});

test("docs/ITEMS.md est à jour (sinon : bun run items:doc)", () => {
    assert.equal(readFileSync("docs/ITEMS.md", "utf8"), render());
});
