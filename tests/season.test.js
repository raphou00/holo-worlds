import { test } from "vitest";
import assert from "node:assert/strict";
import B from "../src/lib/game/boxes.js";
import C from "../src/lib/game/cascade.js";
import S from "../src/lib/game/season.js";
import { play, view } from "../src/lib/game/engine";

/* L'album de saison (src/lib/game/season.js). */

const T0 = S.EPOCH + 1000;
const DAY = 24 * 60 * 60 * 1000;
const fresh = (coins = 0) => ({ balance: coins, prog: B.create(T0) });

test("une saison dure six semaines et a toujours les mêmes vingt objets, tous trouvables", () => {
    assert.equal(S.idAt(T0), 1);
    assert.equal(S.idAt(S.EPOCH + S.DAYS * DAY), 2);
    assert.equal(S.endsAt(1), S.EPOCH + S.DAYS * DAY);
    const pool = new Set(
        S.BOXES.flatMap((b) => B.BOX_BY_ID[b].pool.map((p) => p.item))
    );
    for (const id of [1, 2, 3, 12]) {
        const items = S.featured(id);
        assert.equal(items.length, 20);
        assert.equal(new Set(items).size, 20, "pas de doublon dans l'album");
        assert.deepEqual(S.featured(id), items, "la même liste à chaque appel");
        for (const it of items)
            assert.ok(pool.has(it), `${it} sort d'une boîte de l'album`);
    }
    assert.notDeepEqual(S.featured(1), S.featured(2));
});

test("un objet de l'album obtenu pendant la saison est trouvé, une seule fois", () => {
    const g = fresh();
    const [a] = S.featured(1);
    assert.equal(S.note(g.prog, a, T0), true);
    assert.equal(S.note(g.prog, a, T0), false);
    assert.equal(S.note(g.prog, "pas-un-objet", T0), false);
    assert.equal(S.info(g.prog, T0).found, 1);
    // La saison suivante repart de zéro.
    assert.equal(S.info(g.prog, T0 + S.DAYS * DAY).found, 0);
    assert.equal(S.info(g.prog, T0 + S.DAYS * DAY).id, 2);
});

test("ouvrir une boîte remplit l'album sans toucher au tirage", () => {
    const g = fresh();
    g.prog.pile = Array(40).fill("toy");
    let seen = 0;
    for (let i = 0; i < 40; i++) {
        const { result } = play(g, { action: "open", box: "toy", index: 0 });
        if (result.album) seen += 1;
    }
    assert.equal(view(g).season.found, seen);
});

test("un palier se réclame une fois, quand il est atteint", () => {
    const g = fresh();
    const at = S.TIERS[0].at;
    assert.throws(() => S.claim(g, at, T0), /seasonNotReady/);
    for (const id of S.featured(1).slice(0, at)) S.note(g.prog, id, T0);
    assert.equal(S.info(g.prog, T0).ready, true);
    const pile = g.prog.pile.length;
    const r = S.claim(g, at, T0);
    assert.deepEqual(r.boxes, [S.TIERS[0].box]);
    assert.equal(g.prog.pile.length, pile + 1);
    assert.throws(() => S.claim(g, at, T0), /seasonNotReady/);
    assert.throws(() => S.claim(g, 3, T0), /unknownAction/);
});

test("le joker prend les doublons les moins chers et remplit une case manquante", () => {
    const g = fresh();
    assert.throws(() => S.joker(g, () => 0, T0), /seasonNoDupes/);
    const cheap = [...B.ITEMS].sort((a, b) => a.value - b.value);
    g.prog.inv[cheap[0].id] = 6; // 5 doublons
    g.prog.inv[cheap[1].id] = 5; // 4 doublons
    g.prog.inv[cheap.at(-1).id] = 2; // 1 doublon, le plus cher : on n'y touche pas
    const r = S.joker(g, () => 0, T0);
    assert.equal(r.spent, S.JOKER.dupes);
    assert.equal(g.prog.inv[cheap[0].id], 1);
    assert.equal(g.prog.inv[cheap[1].id], 2);
    assert.equal(g.prog.inv[cheap.at(-1).id], 2);
    assert.equal(S.info(g.prog, T0).found, 1);
    assert.ok(S.featured(1).includes(r.item));
    // Le dernier exemplaire ne part jamais.
    for (const n of Object.values(g.prog.inv)) assert.ok(n >= 1);
});
