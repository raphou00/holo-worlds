import { test } from "vitest";
import assert from "node:assert/strict";
import B from "../src/lib/game/boxes.js";
// Holo Worlds multiplie toute l'économie (content/boxes.js) : les montants des tests suivent.
import { SCALE as X } from "../src/lib/game/content/boxes.js";

const H = 60 * 60 * 1000;
const T0 = Date.UTC(2026, 10, 24, 8, 0, 0);
// Les soldes sont en centimes : 30000 = 300.-.
const state = (now = T0) => ({ balance: 30000 * X, prog: B.create(now) });
// Un hasard prévisible : renvoie les entiers donnés, dans l'ordre.
const seq = (...xs) => {
    let i = 0;
    return (n) => xs[i++] % n;
};
const SHOP = B.BOXES.filter((b) => b.shop);
const first = (boxId) => B.BOX_BY_ID[boxId].pool[0].item;

test("les chances de chaque boîte font exactement 100 %", () => {
    for (const box of B.BOXES) {
        assert.equal(
            box.pool.reduce((a, p) => a + p.odds, 0),
            B.ODDS_BASIS,
            box.id
        );
        for (const p of box.pool) {
            assert.ok(
                Number.isInteger(p.odds) && p.odds > 0,
                `${box.id} ${p.item}`
            );
            assert.ok(
                B.ITEM_BY_ID[p.item],
                `${box.id} : objet inconnu ${p.item}`
            );
        }
        const ids = box.pool.map((p) => p.item);
        assert.equal(
            new Set(ids).size,
            ids.length,
            `${box.id} : objet en double`
        );
    }
});

test("chaque boîte rend en moyenne 92 % de son prix (± 1 %)", () => {
    for (const box of SHOP) {
        const v = B.boxValue(box.id);
        const rate = v / box.price;
        assert.ok(
            Math.abs(rate - B.RETURN_RATE) <= 0.01,
            `${box.id} : ${(rate * 100).toFixed(2)} %`
        );
        // Et des objets qui valent plus que la boîte existent dans chacune.
        assert.ok(B.winChance(box.id) > 0, box.id);
    }
    // La boîte de départ est offerte, ne s'achète pas, et donne de petits objets.
    const starter = B.BOX_BY_ID.wood;
    assert.equal(starter.price, 0);
    assert.equal(starter.shop, false);
    assert.ok(B.boxValue("wood") <= 100 * X);
});

test("les boîtes vont de 2.- à 150.-, les objets de 0.10 à 3000.-, en centimes entiers", () => {
    assert.equal(SHOP.length, 9);
    assert.equal(B.BOXES.length, 10);
    assert.equal(Math.min(...SHOP.map((b) => b.price)), 200 * X);
    assert.equal(Math.max(...SHOP.map((b) => b.price)), 15000 * X);
    for (let i = 1; i < SHOP.length; i++)
        assert.ok(SHOP[i].price > SHOP[i - 1].price);
    assert.equal(B.ITEMS.length, 248);
    for (const it of B.ITEMS)
        assert.ok(
            Number.isInteger(it.value) &&
                it.value >= 10 * X &&
                it.value <= 300000 * X,
            it.id
        );
});

test("chaque identifiant d'objet est unique, chaque objet est dans au moins une boîte", () => {
    const ids = B.ITEMS.map((it) => it.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const it of B.ITEMS) assert.ok(B.BOXES_OF[it.id].length > 0, it.id);
    for (const r of B.RARITIES) assert.ok(B.BY_RARITY[r].length > 0, r);
});

test("la rareté suit la valeur, la lumière suit la valeur comparée au prix", () => {
    assert.equal(B.rarityOfValue(10 * X), "c");
    assert.equal(B.rarityOfValue(100 * X), "u");
    assert.equal(B.rarityOfValue(1000 * X), "r");
    assert.equal(B.rarityOfValue(10000 * X), "e");
    assert.equal(B.rarityOfValue(150000 * X), "l");
    // Une noix de coco à 15.- : épique dans une boîte à 2.-, commune dans une boîte à 150.-.
    assert.equal(B.ITEM_BY_ID.coconut.value, 1500 * X);
    assert.equal(B.tierOf("toy", "coconut"), "e");
    assert.equal(B.tierOf("holo", "coconut"), "c");
    assert.equal(B.tierOf("wood", "lollipop"), B.ITEM_BY_ID.lollipop.rarity);
});

test("le tirage suit l'entier tiré, dans l'ordre de la boîte", () => {
    const box = B.BOX_BY_ID.toy;
    assert.equal(B.drawItem(box, seq(0)).id, box.pool[0].item);
    assert.equal(B.drawItem(box, seq(box.pool[0].odds)).id, box.pool[1].item);
    assert.equal(
        B.drawItem(box, seq(B.ODDS_BASIS - 1)).id,
        box.pool.at(-1).item
    );
});

test("les objets tirés suivent les chances affichées", () => {
    const box = B.BOX_BY_ID.candy;
    const n = 200000,
        counts = {};
    let total = 0;
    for (let i = 0; i < n; i++) {
        const it = B.drawItem(box, B.cryptoRandInt);
        counts[it.id] = (counts[it.id] || 0) + 1;
        total += it.value;
    }
    for (const p of box.pool.slice(0, 5)) {
        const q = p.odds / B.ODDS_BASIS;
        const sd = Math.sqrt((q * (1 - q)) / n);
        assert.ok(
            Math.abs((counts[p.item] || 0) / n - q) < 5 * sd + 1e-4,
            p.item
        );
    }
    // La moyenne observée reste proche de 92 % (large marge : les gros objets sont rares).
    assert.ok(
        Math.abs(total / n / box.price - B.RETURN_RATE) < 0.08,
        `${total / n}`
    );
});

test("un nouveau joueur commence sans pièces, avec la boîte de départ", () => {
    const p = B.create(T0);
    assert.deepEqual(p.pile, ["wood"]);
    assert.equal(B.START.coins, 0);
    assert.equal(p.v, B.VERSION);
});

test("une boîte à thème d'avant reste dans la pile, sous son nouveau nom", () => {
    const p = B.create(T0);
    p.pile = ["sport", "legend", "toy", "nope"];
    assert.deepEqual(B.load(p, T0).pile, ["gift", "holo", "toy"]);
});

test("un ancien état (casino, boîtes de la v1) est remplacé par un état neuf", () => {
    const p = B.load({ xp: 900, quests: [], cards: {} }, T0);
    assert.equal(p.v, B.VERSION);
    assert.deepEqual(p.inv, {});
    assert.equal(B.isCurrent({ xp: 1 }), false);
    assert.equal(B.isCurrent({ v: 2, pile: ["basic"] }), false);
});
test("load complète un état récent sans perdre la collection", () => {
    const s = state();
    s.prog.inv.cap = 3;
    delete s.prog.stats.exchanged;
    const p = B.load(structuredClone(s.prog), T0);
    assert.equal(p.inv.cap, 3);
    assert.equal(p.stats.exchanged, 0);
});

test("la boîte gratuite se recharge toutes les 6 h, deux en réserve au plus", () => {
    const s = state();
    assert.throws(() => B.claimFree(s, T0 + H), /freeBoxNotReady/);
    B.refresh(s.prog, T0 + 6 * H);
    assert.equal(s.prog.free.stock, 1);
    B.refresh(s.prog, T0 + 40 * H);
    assert.equal(s.prog.free.stock, 2);
    // Réserve pleine : on en prend une, la minuterie repart de maintenant.
    const now = T0 + 40 * H;
    B.claimFree(s, now);
    assert.equal(s.prog.free.stock, 1);
    assert.equal(B.freeInfo(s.prog).nextAt, now + 6 * H);
    assert.equal(s.prog.pile[0], B.FREE.box);
});

test("le calendrier avance une fois par jour et ne recule jamais", () => {
    const s = state();
    const a = B.claimDaily(s, T0);
    assert.equal(a.step, 0);
    assert.equal(s.balance, 30000 * X + B.CALENDAR[0].coins);
    assert.throws(() => B.claimDaily(s, T0 + H), /alreadyClaimedToday/);
    // Trois jours d'absence : on reprend à la case suivante, pas à zéro.
    const b = B.claimDaily(s, T0 + 4 * 24 * H);
    assert.equal(b.step, 1);
    assert.deepEqual(b.boxes, [B.CALENDAR[1].box]);
});

test("le calendrier recommence après la septième case", () => {
    const s = state();
    for (let d = 0; d < 7; d++) B.claimDaily(s, T0 + d * 24 * H);
    assert.equal(B.claimDaily(s, T0 + 7 * 24 * H).step, 0);
});

test("acheter une boîte débite les centimes et la pose sur la pile", () => {
    const s = state();
    B.buy(s, "holo", 2);
    assert.equal(s.balance, 0);
    assert.equal(s.prog.pile.length, 3);
    assert.throws(() => B.buy(s, "toy"), /notEnoughBalance/);
    assert.throws(() => B.buy(s, "nope"), /unknownBox/);
    // La boîte de départ ne s'achète pas.
    assert.throws(() => B.buy(state(), "wood"), /unknownBox/);
});

test("ouvrir une boîte la retire de la pile et ajoute l'objet", () => {
    const s = state();
    s.prog.pile = ["toy", "toy"];
    const out = B.open(s, { index: 0, boxId: "toy" }, seq(0), T0);
    assert.equal(out.item, first("toy"));
    assert.equal(out.value, B.ITEM_BY_ID[out.item].value);
    assert.equal(out.isNew, true);
    assert.equal(s.prog.pile.length, 1);
    assert.equal(s.prog.inv[out.item], 1);
    assert.equal(s.prog.shards, undefined);
    assert.equal(s.prog.stats.opened, 1);
    const again = B.open(s, { index: 0, boxId: "toy" }, seq(0), T0);
    assert.equal(again.isNew, false);
    assert.equal(again.count, 2);
});

test("on n'ouvre que la boîte montrée au joueur", () => {
    const s = state();
    assert.throws(
        () => B.open(s, { index: 0, boxId: "holo" }, seq(0), T0),
        /noBoxToOpen/
    );
    assert.throws(
        () => B.open(s, { index: 5, boxId: "wood" }, seq(0), T0),
        /noBoxToOpen/
    );
    // Un objet qui n'est pas dans la boîte ne peut pas en sortir.
    assert.throws(
        () => B.open(s, { index: 0, boxId: "wood" }, { id: "castle" }, T0),
        /invalidAction/
    );
});

test("monter de niveau offre une boîte", () => {
    const s = state();
    s.prog.pile = Array(5).fill("gift");
    const outs = [];
    for (let i = 0; i < 5; i++)
        outs.push(
            B.open(
                s,
                { index: s.prog.pile.lastIndexOf("gift"), boxId: "gift" },
                seq(0),
                T0
            )
        );
    // 5 boîtes Arcade à 10 XP = 50 XP = niveau 2.
    assert.equal(B.BOX_BY_ID.gift.xp, 10);
    assert.equal(B.levelInfo(s.prog.xp).level, 2);
    assert.deepEqual(outs.at(-1).levels, [
        { level: 2, box: B.LEVEL_BOXES.every },
    ]);
    assert.equal(B.levelBox(5), B.LEVEL_BOXES.fifth);
    assert.equal(B.levelBox(10), B.LEVEL_BOXES.tenth);
});

test("l'échange ne prend que les doublons", () => {
    const s = state();
    s.prog.inv = { yoyo: 3, ruby: 1 };
    assert.throws(() => B.exchange(s, "ruby", 1), /onlyDuplicates/);
    assert.throws(() => B.exchange(s, "yoyo", 3), /onlyDuplicates/);
    const out = B.exchange(s, "yoyo", 2);
    assert.equal(out.coins, 2 * B.ITEM_BY_ID.yoyo.value);
    assert.equal(s.prog.inv.yoyo, 1);
});

test("échanger tous les doublons", () => {
    const s = state();
    s.prog.inv = { yoyo: 3, ruby: 1, unicorn: 2 };
    const out = B.exchangeDuplicates(s);
    assert.equal(out.qty, 3);
    assert.equal(
        out.coins,
        2 * B.ITEM_BY_ID.yoyo.value + B.ITEM_BY_ID.unicorn.value
    );
    assert.deepEqual(s.prog.inv, { yoyo: 1, ruby: 1, unicorn: 1 });
    assert.throws(() => B.exchangeDuplicates(s), /noDuplicates/);
});

test("plus d'éclats : un ancien état les perd au chargement", () => {
    const old = state().prog;
    old.shards = 1801;
    assert.equal("shards" in B.load(old, T0), false);
    assert.equal(B.craft, undefined);
});

test("les missions du jour se réclament une fois, puis le bonus", () => {
    const s = state();
    assert.throws(() => B.claimMission(s, "open", T0), /missionNotDone/);
    s.prog.pile = Array(3).fill("toy");
    for (let i = 0; i < 3; i++)
        B.open(s, { index: 0, boxId: "toy" }, seq(0), T0);
    const coins = s.balance;
    B.claimMission(s, "open", T0);
    assert.equal(
        s.balance,
        coins + B.MISSIONS.find((m) => m.id === "open").coins
    );
    assert.throws(() => B.claimMission(s, "open", T0), /missionNotDone/);
    s.prog.mis.done.free = 1;
    s.prog.mis.done.exchange = 1;
    // Les parties de Cascade finies sont comptées par le moteur (engine.ts).
    s.prog.mis.done.cascade = 2;
    B.claimMission(s, "cascade", T0);
    B.claimMission(s, "free", T0);
    B.claimMission(s, "exchange", T0);
    assert.equal(B.missionsInfo(s.prog, T0).bonus.ready, true);
    const pile = s.prog.pile.length;
    B.claimMission(s, "bonus", T0);
    assert.equal(s.prog.pile.length, pile + 1);
    // Le lendemain, tout recommence.
    assert.equal(B.missionsInfo(s.prog, T0 + 24 * H).list[0].progress, 0);
});

test("une série complète se réclame une fois", () => {
    const s = state();
    const serie = B.SERIES[0];
    assert.throws(() => B.claimSeries(s, serie.id), /seriesNotComplete/);
    for (const it of serie.items) s.prog.inv[it.id] = 1;
    assert.equal(B.seriesInfo(s.prog)[0].ready, true);
    const reward = B.seriesReward(serie.id);
    assert.equal(reward.coins % 10, 0);
    B.claimSeries(s, serie.id);
    assert.equal(s.balance, 30000 * X + reward.coins);
    assert.equal(s.prog.pile[0], reward.box);
    assert.throws(() => B.claimSeries(s, serie.id), /seriesNotComplete/);
});

test("ce qui attend le joueur", () => {
    const s = state();
    const a = B.attention(s.prog, T0);
    assert.equal(a.daily, true);
    assert.equal(a.free, false);
    assert.equal(B.attention(s.prog, T0 + 7 * H).free, true);
});
