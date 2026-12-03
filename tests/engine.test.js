import { test } from "vitest";
import assert from "node:assert/strict";
import B from "../src/lib/game/boxes.js";
import C from "../src/lib/game/cascade.js";
import { play, view } from "../src/lib/game/engine";

/* Le moteur sans serveur (src/lib/game/engine.ts) : la partie jouée sur
   l'appareil, sans compte. Mêmes règles que le serveur, mêmes refus. */

const fresh = (coins = 0) => ({ balance: coins, prog: B.create() });

test("ouvrir la boîte de départ ajoute un objet et une ligne d'historique", () => {
    const g = fresh();
    const box = g.prog.pile[0];
    const { result, entry } = play(g, { action: "open", box, index: 0 });
    assert.ok(B.ITEM_BY_ID[result.item]);
    assert.equal(g.prog.inv[result.item], 1);
    assert.equal(g.prog.pile.length, 0);
    assert.equal(entry.game, "bx");
    assert.match(entry.label, /^content\.boxes\./);
});

test("acheter sans assez de pièces est refusé avec la clé du message", () => {
    const g = fresh(0);
    assert.throws(
        () => play(g, { action: "buy", box: B.BOXES.find((b) => b.shop).id }),
        (e) => e instanceof B.BoxError && e.code === "api.notEnoughBalance"
    );
});

test("acheter retire le prix du solde et met la boîte dans la pile", () => {
    const box = B.BOXES.find((b) => b.shop);
    const g = fresh(box.price * 3);
    const { entry } = play(g, { action: "buy", box: box.id, count: 2 });
    assert.equal(g.balance, box.price);
    assert.equal(entry.stake, box.price * 2);
    assert.equal(g.prog.pile.filter((id) => id === box.id).length, 2);
});

test("une action inconnue ou un objet inconnu est refusé", () => {
    const g = fresh();
    assert.throws(() => play(g, { action: "nope" }), B.BoxError);
    assert.throws(
        () => play(g, { action: "exchange", item: "pas-un-objet" }),
        B.BoxError
    );
});

test("Cascade : une partie démarre, une seconde est refusée tant qu'elle dure", () => {
    const g = fresh();
    play(g, { action: "cascade-start" });
    assert.ok(g.prog.cascade && !g.prog.cascade.over);
    assert.throws(
        () => play(g, { action: "cascade-start" }),
        (e) => e.code === "api.cascadeRunning" && e.status === 409
    );
});

test("la vue calcule niveau, missions et pièces à partir de l'état", () => {
    const g = fresh(1234);
    const v = view(g);
    assert.equal(v.coins, 1234);
    assert.equal(v.level.level, B.levelInfo(0).level);
    assert.ok(Array.isArray(v.series));
});

test("Cascade : un coup valable joue le plateau et compte un coup", () => {
    const g = fresh();
    play(g, { action: "cascade-start" });
    const game = g.prog.cascade;
    const before = game.moves;
    const m = C.findMove(game.board, game.cage);
    const played = play(g, { action: "cascade-swap", a: m[0], b: m[1] });
    assert.ok(played.result.steps.length > 0);
    assert.equal(g.prog.cascade.turns, 1);
    assert.ok(g.prog.cascade.moves <= before);
});

test("Cascade : un indice coûte une ampoule, la vue donne le niveau et l'objectif", () => {
    const g = fresh();
    const v = view(g);
    assert.equal(v.cz.level, 1);
    assert.equal(v.cz.bulbs, C.BULBS.start);
    assert.equal(v.cz.next.target, C.level(1).target);
    play(g, { action: "cascade-start" });
    const { result } = play(g, { action: "cascade-hint" });
    assert.equal(result.move.length, 2);
    assert.equal(view(g).cz.bulbs, C.BULBS.start - 1);
});

test("une partie de Cascade finie compte pour la mission du jour", () => {
    const g = fresh();
    play(g, { action: "cascade-start" });
    let turn = 0;
    while (!g.prog.cascade.over) {
        const m = C.findMove(g.prog.cascade.board, g.prog.cascade.cage);
        if (!m) break;
        play(g, { action: "cascade-swap", a: m[0], b: m[1] });
        assert.ok(turn++ < 200);
    }
    assert.equal(g.prog.cascadeStats.games, 1);
    // Un niveau déjà atteint se rejoue ; un niveau pas encore atteint, non.
    const reached = view(g).cz.level;
    assert.throws(
        () => play(g, { action: "cascade-start", level: reached + 1 }),
        (e) => e.code === "api.invalidAction"
    );
    play(g, { action: "cascade-start", level: 1 });
    assert.equal(g.prog.cascade.level, 1);
    assert.equal(g.prog.mis.done.cascade, 1);
});

test("la carte et le défi du jour : un niveau choisi remplace la partie en cours, le défi ne se joue qu'une fois", () => {
    const g = fresh();
    g.prog.cz = { level: 5, bulbs: 3, stars: {} };
    play(g, { action: "cascade-start" });
    const board = g.prog.cascade.board.slice();
    // Le même niveau : la partie est reprise telle quelle.
    play(g, { action: "cascade-start", level: 5 });
    assert.deepEqual(g.prog.cascade.board, board);
    // Un autre niveau de la carte : la partie en cours est abandonnée.
    play(g, { action: "cascade-start", level: 2 });
    assert.equal(g.prog.cascade.level, 2);

    const now = Date.parse("2026-12-01T09:00:00");
    play(g, { action: "daily-start" }, now);
    assert.ok(g.prog.cascade.daily);
    assert.equal(view(g, now).daily.played, true);
    // Les essais sont libres : un nouveau défi, le même plateau.
    const daily = g.prog.cascade.board.slice();
    play(g, { action: "daily-start" }, now);
    assert.deepEqual(g.prog.cascade.board, daily);
    assert.equal(view(g, now).daily.tries, 2);
    assert.equal(view(g, now + 86400000).daily.played, false);
});
