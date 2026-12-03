import { test } from "vitest";
import assert from "node:assert/strict";
import B from "../src/lib/game/boxes.js";
import C from "../src/lib/game/cascade.js";

const { CAISSE, DRAGON, H, N, PANIER, POMME, W } = C;

/* Un plateau sans aucun groupe : des sortes qui changent à chaque case (0..TYPES-1 en boucle, décalé d'une ligne à
   l'autre), si bien que deux voisines ne sont jamais pareilles. On y pose ensuite à la main ce qu'on veut tester. */
const calm = () =>
    Array.from({ length: N }, (_, i) => (i + 3 * Math.floor(i / W)) % C.TYPES);
/** Une partie au plateau imposé, sans cage ni caisse, avec un objectif hors d'atteinte. */
const game = (board) => ({
    ...C.create(C.seeded("1")),
    board,
    cage: Array(N).fill(0),
    lit: Array(N).fill(0),
    target: 1e9,
});
const at = (r, c) => r * W + c;
/** Sur la ligne du bas : `cols` fruits de la sorte `k`, un trou en colonne `hole`, et le fruit manquant au-dessus du
    trou. Échanger le trou avec la case du dessus réunit le groupe. Renvoie les deux cases à échanger. */
const setup = (b, cols = [0, 1, 3], hole = 2, k = 5) => {
    const r = H - 1;
    for (let i = 0; i < N; i++) if (b[i] === k) b[i] = (k + 1) % C.TYPES;
    cols.forEach((c) => (b[at(r, c)] = k));
    b[at(r, hole)] = (k + 2) % C.TYPES;
    b[at(r - 1, hole)] = k;
    // Rien de la même sorte autour, pour que le groupe ait exactement la taille voulue : au-dessus, deux autres
    // sortes en alternance (qui ne forment rien entre elles).
    for (let c = 0; c < W; c++) if (c !== hole) b[at(r - 1, c)] = c % 2;
    for (let c = 0; c < W; c++) b[at(r - 2, c)] = 2 + (c % 2);
    for (let c = 0; c < W; c++)
        if (!cols.includes(c) && c !== hole && b[at(r, c)] === k)
            b[at(r, c)] = 4;
    return [at(r, hole), at(r - 1, hole)];
};
const boomOf = (steps) => steps.find((s) => s.t === "boom");

test("le bonus paie toutes les cases allumées, et davantage à chaque niveau", () => {
    assert.equal(C.BONUS.xp.length, C.MAX_LEVEL + 1);
    for (let l = 1; l <= C.MAX_LEVEL; l++) {
        assert.ok(C.BONUS.xp[l] > 0, "une case allumée paie toujours");
        assert.ok(C.BONUS.xp[l] > C.BONUS.xp[l - 1]);
    }
});

test("le hasard à graine rejoue la même suite", () => {
    const a = C.seeded("00ff00ff00ff00ff00ff00ff00ff00ff");
    const b = C.seeded("00ff00ff00ff00ff00ff00ff00ff00ff");
    const xs = Array.from({ length: 50 }, () => a(1000));
    assert.deepEqual(
        Array.from({ length: 50 }, () => b(1000)),
        xs
    );
    assert.ok(new Set(xs).size > 30);
});

test("un groupe : 4 fruits identiques qui se touchent par un côté ; les bonus n'en font jamais partie", () => {
    const b = calm();
    assert.equal(C.groups(b).length, 0);
    for (let i = 0; i < N; i++) if (b[i] === 0) b[i] = 1;
    [0, 1, 2].forEach((i) => (b[i] = 0));
    assert.equal(C.groups(b).length, 0, "trois en ligne : rien");
    b[W + 3] = 0;
    assert.equal(C.groups(b).length, 0, "le quatrième en diagonale : rien");
    b[3] = PANIER;
    assert.equal(C.groups(b).length, 0, "un bonus ne compte pas pour un fruit");
    b[3] = 0;
    assert.equal(C.groups(b).length, 1);
});

test("un échange n'est valable que s'il forme un groupe, entre voisines, jamais avec une cage ou une caisse", () => {
    const b = calm();
    const [x, y] = setup(b);
    const g = game(b);
    assert.equal(C.swapMakes(g.board, x, y, g.cage), true);
    assert.equal(C.swapMakes(g.board, 5, 6, g.cage), false, "ne forme rien");
    assert.equal(C.swapMakes(g.board, 0, 2 * W, g.cage), false, "pas voisines");
    g.cage[y] = 1;
    assert.throws(() => C.swap(g, x, y, C.seeded("0")), /api\.cascadeBlocked/);
    g.cage[y] = 0;
    g.board[y] = CAISSE;
    assert.throws(() => C.swap(g, x, y, C.seeded("0")), /api\.cascadeBlocked/);
    const calmGame = game(calm());
    const before = structuredClone(calmGame);
    assert.throws(
        () => C.swap(calmGame, 0, 1, C.seeded("0")),
        /api\.cascadeNoGroup/
    );
    assert.deepEqual(calmGame, before, "un échange refusé ne coûte rien");
});

test("un échange joue un coup : le groupe fusionne, rapporte de l'XP, ses cases s'allument, tout retombe", () => {
    const b = calm();
    const [x, y] = setup(b);
    const g = game(b);
    const moves = g.moves;
    const { steps } = C.swap(g, x, y, C.seeded("ab"));
    assert.equal(g.turns, 1);
    assert.equal(g.moves, moves - 1);
    assert.deepEqual(
        steps.slice(0, 4).map((s) => s.t),
        ["swap", "link", "boom", "fall"]
    );
    const boom = boomOf(steps);
    assert.equal(boom.cells.length, 4);
    assert.equal(boom.gain, 4 * C.POINTS.cell);
    for (const i of boom.cells) assert.equal(boom.lit[i], 1);
    assert.ok(g.score >= boom.gain);
    assert.ok(
        g.board.every((v) => v !== null),
        "le plateau reste plein"
    );
});

test("un gros groupe rapporte plus par fruit, et laisse un bonus à la place de la case déplacée", () => {
    // `more` : des fruits de la même sorte posés au-dessus des bouts de la ligne, pour grossir le groupe sans qu'il
    // existe avant l'échange (quatre fruits alignés d'un seul côté du trou formeraient déjà un groupe).
    const cases = [
        { cols: [0, 1, 3, 4], more: [], kind: PANIER, size: 5 },
        { cols: [0, 1, 3, 4], more: [0], kind: DRAGON, size: 6 },
        { cols: [0, 1, 3, 4], more: [0, 4], kind: POMME, size: 7 },
    ];
    for (const { cols, more, kind, size } of cases) {
        const b = calm();
        const [x, y] = setup(b, cols);
        more.forEach((c) => (b[at(H - 2, c)] = 5));
        const g = game(b);
        assert.equal(C.groups(g.board).length, 0);
        const boom = boomOf(C.swap(g, x, y, C.seeded("g")).steps);
        assert.deepEqual(boom.made, [{ i: x, kind }], `groupe de ${size}`);
        assert.equal(
            boom.cells.length,
            size - 1,
            "le fruit déplacé devient le bonus"
        );
        assert.equal(
            boom.gain,
            size * C.POINTS.cell + (size - C.MIN_GROUP) * C.POINTS.extra
        );
    }
});

test("un fruit en cage compte dans son groupe et se libère sans disparaître ; une fusion à côté ouvre cages et caisses", () => {
    const b = calm();
    const [x, y] = setup(b);
    const g = game(b);
    const r = H - 1;
    g.cage[at(r, 0)] = 1; // un fruit du groupe
    g.cage[at(r - 1, 3)] = 1; // un voisin du groupe
    g.board[at(r, 4)] = CAISSE; // une caisse voisine
    const boom = boomOf(C.swap(g, x, y, C.seeded("ab")).steps);
    assert.ok(!boom.cells.includes(at(r, 0)), "le fruit en cage reste");
    for (const i of [at(r, 0), at(r - 1, 3), at(r, 4)])
        assert.ok(boom.broke.includes(i));
});

// ---------- Les bonus ----------

test("le panier, déclenché par une fusion à côté de lui, fait exploser les cases qui l'entourent", () => {
    const b = calm();
    const [x, y] = setup(b);
    const basket = at(H - 2, 0); // juste au-dessus d'un fruit du groupe
    b[basket] = PANIER;
    const g = game(b);
    const boom = boomOf(C.swap(g, x, y, C.seeded("p")).steps);
    assert.equal(boom.fired.length, 1);
    assert.equal(boom.fired[0].i, basket);
    assert.equal(boom.fired[0].kind, PANIER);
    // Le bonus dit ce qu'il touche (l'écran en trace les rayons) : les 5 cases autour de lui, sans lui.
    assert.equal(boom.fired[0].cells.length, 5);
    // Autour du panier (coin gauche) : 6 cases avec lui, dont 2 du groupe.
    assert.equal(boom.blast.length, 6 - 2);
    assert.ok(boom.cells.includes(basket), "le panier disparaît en explosant");
});

test("le fruit du dragon fait disparaître tous les fruits de la sorte qu'on vient de fusionner", () => {
    const b = calm();
    const [x, y] = setup(b);
    b[at(H - 2, 0)] = DRAGON;
    // Trois fruits de la même sorte ailleurs sur le plateau, séparés les uns des autres.
    const far = [at(0, 0), at(0, 3), at(0, 6)];
    far.forEach((i) => (b[i] = 5));
    const g = game(b);
    assert.equal(C.groups(g.board).length, 0);
    const boom = boomOf(C.swap(g, x, y, C.seeded("d")).steps);
    assert.equal(boom.fired[0].kind, DRAGON);
    for (const i of far)
        assert.ok(boom.cells.includes(i), "emporté par le fruit du dragon");
});

test("la pomme dorée lance le bonus : chaque case allumée paie de l'XP, puis les lumières s'éteignent", () => {
    const b = calm();
    const [x, y] = setup(b);
    b[at(H - 2, 0)] = POMME;
    const g = game(b);
    // Deux cases déjà allumées ailleurs, à des niveaux différents.
    g.lit[0] = 1;
    g.lit[1] = 3;
    const { steps } = C.swap(g, x, y, C.seeded("o"));
    assert.equal(boomOf(steps).fired[0].kind, POMME);
    const bonus = steps.find((s) => s.t === "bonus");
    assert.ok(bonus, "le bonus s'est lancé");
    // Les deux cases d'avant, les 4 du groupe et celle de la pomme : toutes paient.
    assert.ok(bonus.prizes.length >= 7);
    assert.ok(bonus.prizes.every((p) => p.xp === C.BONUS.xp[p.level]));
    assert.equal(bonus.prizes.find((p) => p.i === 1).xp, C.BONUS.xp[3]);
    assert.equal(
        bonus.gain,
        bonus.prizes.reduce((x, p) => x + p.xp, 0)
    );
    assert.equal(bonus.score, g.score);
    assert.ok(
        g.lit.every((l) => l === 0),
        "tout est éteint"
    );
});

test("un bonus pris dans une explosion se déclenche à son tour", () => {
    const b = calm();
    const [x, y] = setup(b);
    b[at(H - 2, 0)] = PANIER;
    b[at(H - 3, 1)] = PANIER; // dans le souffle du premier
    const g = game(b);
    const boom = boomOf(C.swap(g, x, y, C.seeded("c")).steps);
    assert.equal(boom.fired.length, 2);
});

// ---------- Niveaux, objectif, coups ----------

test("une partie neuve : aucun groupe tout fait, un échange possible, les obstacles du niveau", () => {
    for (let n = 1; n <= 40; n++) {
        const lv = C.level(n);
        const g = C.create(C.seeded(n.toString(16)), n);
        assert.equal(C.groups(g.board).length, 0);
        assert.ok(C.findMove(g.board, g.cage));
        assert.equal(g.moves, lv.moves);
        assert.equal(g.target, lv.target);
        assert.equal(g.cage.filter(Boolean).length, lv.cages);
        assert.equal(g.board.filter((v) => v === CAISSE).length, lv.crates);
        for (let i = 0; i < W; i++)
            assert.ok(
                g.board[i] !== CAISSE && !g.cage[i],
                "rien sur la ligne du haut"
            );
    }
    assert.equal(
        C.level(1).cages + C.level(1).crates,
        0,
        "le premier niveau n'a aucun obstacle"
    );
    assert.ok(
        C.level(60).stars[1] > C.level(1).stars[1],
        "l'XP demandée monte"
    );
    // Les deux premiers niveaux demandent de l'XP ; ensuite les quatre sortes d'objectif tournent.
    assert.equal(C.level(1).goal.kind, "xp");
    assert.equal(C.level(2).goal.kind, "xp");
    const kinds = new Set();
    for (let n = 3; n <= 12; n++) kinds.add(C.level(n).goal.kind);
    assert.deepEqual([...kinds].sort(), ["cages", "crates", "fruit", "xp"]);
    assert.ok(C.level(5).hard && !C.level(4).hard);
});

test("l'objectif atteint termine le niveau tout de suite, le niveau suivant s'ouvre", () => {
    const b = calm();
    const [x, y] = setup(b);
    const g = game(b);
    g.target = 30;
    const left = g.moves - 1;
    const { steps } = C.swap(g, x, y, C.seeded("w"));
    assert.equal(g.over, true);
    assert.equal(g.reason, "won");
    assert.equal(g.left, left);
    assert.equal(steps.at(-1).t, "end");
    assert.throws(() => C.swap(g, x, y, C.seeded("0")), /api\.cascadeOver/);

    const prog = B.create(0);
    assert.equal(C.info(prog).level, 1);
    assert.equal(C.info(prog).bulbs, C.BULBS.start);
    C.finish(prog, g);
    assert.equal(C.info(prog).level, 2);
    assert.equal(C.info(prog).bulbs, C.BULBS.start + 1);
});

test("récolter un fruit : seuls les fruits de la sorte demandée font avancer l'objectif", () => {
    const b = calm();
    const [x, y] = setup(b); // un groupe de 4 fruits de la sorte 5
    const g = game(b);
    g.goal = { kind: "fruit", type: 5 };
    g.target = 4;
    const { steps } = C.swap(g, x, y, C.seeded("f"));
    assert.equal(boomOf(steps).done, 4);
    assert.equal(g.reason, "won", "4 fruits récoltés sur 4");

    const b2 = calm();
    const [x2, y2] = setup(b2);
    const g2 = game(b2);
    g2.goal = { kind: "fruit", type: 0 };
    g2.target = 4;
    assert.equal(
        boomOf(C.swap(g2, x2, y2, C.seeded("f")).steps).done,
        0,
        "une autre sorte ne compte pas"
    );
});

test("casser des caisses, ouvrir des cages : chaque obstacle libéré fait avancer son objectif", () => {
    const b = calm();
    const [x, y] = setup(b);
    b[at(H - 2, 0)] = CAISSE; // au-dessus d'un fruit du groupe
    const g = game(b);
    g.goal = { kind: "crates", type: null };
    g.target = 1;
    C.swap(g, x, y, C.seeded("c"));
    assert.equal(g.done, 1);
    assert.equal(g.reason, "won");

    const b2 = calm();
    const [x2, y2] = setup(b2);
    const g2 = game(b2);
    g2.cage[at(H - 2, 0)] = 1;
    g2.goal = { kind: "cages", type: null };
    g2.target = 5;
    C.swap(g2, x2, y2, C.seeded("c"));
    assert.equal(g2.done, 1);
    assert.equal(g2.over, false, "il en faut cinq");
});

test("les étoiles : une pour le niveau réussi, les autres à l'XP, et chaque coup restant ajoute de l'XP", () => {
    const b = calm();
    const [x, y] = setup(b);
    const g = game(b);
    g.target = 30;
    const left = g.moves - 1;
    // Des seuils que seuls les coups restants permettent de passer : le deuxième oui, le troisième non.
    g.starsAt = [left * C.STARS.perMove, 1e9];
    const { steps } = C.swap(g, x, y, C.seeded("s"));
    const paid = steps.find((s) => s.t === "left");
    assert.equal(paid.gain, left * C.STARS.perMove);
    assert.equal(paid.score, g.score);
    assert.equal(g.stars, 2);

    // Les étoiles sont gardées par niveau (le meilleur essai) ; rejouer ne redonne pas d'ampoule.
    const prog = B.create(0);
    C.finish(prog, g);
    assert.equal(C.info(prog).stars[1], 2);
    assert.equal(C.info(prog).starsTotal, 2);
    const bulbs = C.info(prog).bulbs;
    C.finish(prog, { ...g, stars: 1 });
    assert.equal(C.info(prog).stars[1], 2, "un moins bon essai n'efface rien");
    C.finish(prog, { ...g, stars: 3 });
    assert.equal(C.info(prog).stars[1], 3);
    assert.equal(C.info(prog).bulbs, bulbs);
    assert.equal(C.info(prog).level, 2);
});

test("plus de coups sans l'objectif : le niveau est à refaire, rien n'est perdu ni puni", () => {
    const b = calm();
    const [x, y] = setup(b);
    const g = game(b);
    g.moves = 1;
    C.swap(g, x, y, C.seeded("l"));
    assert.equal(g.over, true);
    assert.equal(g.reason, "moves");
    assert.equal(g.left, 0);
    const prog = B.create(0);
    C.finish(prog, g);
    assert.equal(C.info(prog).level, 1, "on rejoue le même niveau");
    assert.equal(C.info(prog).bulbs, C.BULBS.start);
});

test("une partie se joue jusqu'au bout sans jamais rester bloquée", () => {
    const ends = { won: 0, moves: 0 };
    for (let s = 0; s < 40; s++) {
        const g = C.create(C.seeded(`5${s}`), 1 + (s % 30));
        let turn = 0;
        while (!g.over) {
            const m = C.findMove(g.board, g.cage);
            assert.ok(m, "une partie en cours a toujours un échange possible");
            C.swap(g, m[0], m[1], C.seeded(`${s}x${turn++}`));
            assert.ok(turn < 200);
        }
        ends[g.reason] += 1;
        assert.equal(g.reason === "won", C.progress(g) >= g.target);
        assert.equal(g.stars > 0, g.reason === "won");
        assert.ok(g.stars <= 3);
    }
    assert.ok(ends.won > 0 && ends.moves > 0, JSON.stringify(ends));
}, 30000);

// ---------- Indices ----------

test("un indice coûte une ampoule et montre le plus gros échange ; sans ampoule, il est refusé", () => {
    const prog = B.create(0);
    const b = calm();
    const [x, y] = setup(b, [0, 1, 3, 4]);
    const g = game(b);
    const out = C.hint(prog, g);
    assert.deepEqual([...out.move].sort(), [x, y].sort());
    assert.equal(out.bulbs, C.BULBS.start - 1);
    prog.cz.bulbs = 0;
    assert.throws(() => C.hint(prog, g), /api\.cascadeNoBulb/);
    assert.equal(prog.cz.bulbs, 0);
});

test("le même coup avec la même graine donne exactement le même résultat", () => {
    const start = C.create(C.seeded("abc"), 7);
    const [a, b] = C.findMove(start.board, start.cage);
    const g1 = structuredClone(start),
        g2 = structuredClone(start);
    assert.deepEqual(
        C.swap(g1, a, b, C.seeded("feed")),
        C.swap(g2, a, b, C.seeded("feed"))
    );
    assert.deepEqual(g1, g2);
});

test("les mondes : vingt niveaux chacun, six objets, puis on repart du premier", () => {
    const { WORLDS } = C;
    assert.equal(C.level(1).world, 0);
    assert.equal(C.level(20).world, 0);
    assert.equal(C.level(21).world, 1);
    const w = C.worldOf(21);
    assert.equal(w.first, 21);
    assert.equal(w.last, 40);
    for (const x of WORLDS.list) {
        assert.equal(x.symbols.length, C.TYPES, x.id);
        assert.equal(new Set(x.symbols.map((s) => s.image)).size, C.TYPES);
        // Les trois bonus sont d'autres objets que ceux du plateau.
        const sp = Object.values(x.specials);
        assert.equal(sp.length, 3, x.id);
        for (const s of x.symbols)
            assert.ok(!sp.some((p) => p.endsWith(`/${s.image}.webp`)), x.id);
    }
    // Une série de la collection par monde, toutes.
    assert.equal(new Set(WORLDS.list.map((x) => x.id)).size, 20);
    const after = WORLDS.list.length * WORLDS.size + 1;
    assert.equal(C.worldOf(after).id, WORLDS.list[0].id);
    assert.equal(C.create(C.seeded("w"), 25).world, 1);
});

test("le défi du jour : même plateau et mêmes chutes pour tout le monde, essais libres", () => {
    const day = "2026-12-01";
    const a = C.createDaily(day),
        b = C.createDaily(day);
    assert.deepEqual(a, b);
    assert.notDeepEqual(C.createDaily("2026-12-02").board, a.board);
    // Le même échange donne les mêmes fruits qui tombent, quel que soit le hasard passé.
    const [x, y] = C.findMove(a.board, a.cage);
    C.swap(a, x, y, C.seeded("un"));
    C.swap(b, x, y, C.seeded("deux"));
    assert.deepEqual(a.board, b.board);

    // On joue jusqu'au bout : pas d'objectif qui arrête la partie.
    const now = Date.parse("2026-12-01T10:00:00");
    const prog = B.create(now);
    let g = C.startDaily(prog, now);
    assert.equal(g.daily, C.dayKey(now));
    // Un nouvel essai repart du même défi.
    const first = structuredClone(g);
    assert.deepEqual(C.startDaily(prog, now), first);
    assert.equal(C.dailyInfo(prog, now).tries, 2);
    g = prog.cascade;
    g.score = 1e6;
    while (!g.over) {
        const m = C.findMove(g.board, g.cage);
        C.swap(g, m[0], m[1], C.seeded("z"));
    }
    assert.equal(g.reason, "daily");
    assert.equal(g.stars, 3);
    const level = C.meta(prog).level;
    C.finish(prog, g);
    assert.equal(C.meta(prog).level, level);
    const info = C.dailyInfo(prog, now);
    assert.equal(info.done, true);
    assert.equal(info.score, g.score);
    assert.equal(info.stars, 3);

    // Un essai moins bon ensuite ne fait pas perdre le record du jour.
    const worse = C.startDaily(prog, now);
    while (!worse.over) {
        const m = C.findMove(worse.board, worse.cage);
        C.swap(worse, m[0], m[1], C.seeded("z"));
    }
    C.finish(prog, worse);
    assert.ok(worse.score < g.score);
    assert.equal(C.dailyInfo(prog, now).score, g.score);
    assert.equal(C.dailyInfo(prog, now).stars, 3);
    assert.equal(C.dailyInfo(prog, now).tries, 3);
    assert.equal(C.dailyInfo(prog, now + 86400000).played, false);
});
