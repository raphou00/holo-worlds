// Mesure de Cascade : trois robots jouent `GAMES` parties chacun.
//   - « hasard »   : un échange possible, pris au hasard ;
//   - « glouton »  : l'échange qui fusionne le plus de fruits tout de suite ;
//   - « attentif » : comme le glouton, mais il préfère fusionner à côté d'un bonus, ouvrir les cages et rejouer sur les
//                    cases déjà allumées, surtout à côté d'une pomme dorée.
// D'abord les points marqués sans objectif (pour régler LEVELS), puis la part de niveaux réussis à plusieurs niveaux.
// L'écart entre le hasard et l'attentif dit s'il y a quelque chose à réfléchir.
//   bun scripts/cascade/mesure.mjs [parties]
import C from "../../src/lib/game/cascade.js";

const GAMES = Number(process.argv[2] ?? 300);

const moves = (g) => {
    const out = [];
    for (let i = 0; i < C.N; i++)
        for (const j of C.neighbours(i))
            if (j > i && C.swapMakes(g.board, i, j, g.cage)) out.push([i, j]);
    return out;
};
const cellsOf = (g, [a, b]) => {
    const t = g.board.slice();
    [t[a], t[b]] = [t[b], t[a]];
    return {
        t,
        cells: [...new Set(C.groups(t).flat())],
        sizes: C.groups(t).map((x) => x.length),
    };
};
const greedy = (g, m) => cellsOf(g, m).cells.length;
const careful = (g, m) => {
    const { t, cells, sizes } = cellsOf(g, m);
    const lit = g.lit.reduce((x, l) => x + C.BONUS.xp[l], 0);
    let s = cells.length;
    for (const size of sizes) if (size >= 5) s += (size - 4) * 4;
    // L'objectif du niveau : le robot attentif joue pour lui.
    const kind = g.goal?.kind;
    if (kind === "fruit")
        s += cells.filter((i) => t[i] === g.goal.type).length * 3;
    const near = new Set();
    for (const i of cells) {
        s += g.lit[i];
        if (g.cage[i] && kind === "cages") s += 9;
        for (const j of C.neighbours(i)) {
            if (C.isBonus(t[j])) near.add(j);
            if (g.cage[j]) s += kind === "cages" ? 9 : 2;
            if (t[j] === C.CAISSE) s += kind === "crates" ? 9 : 2;
        }
    }
    for (const j of near)
        // La pomme dorée vaut ce que les cases allumées paieraient : peu au début, beaucoup en fin de partie.
        s +=
            t[j] === C.POMME
                ? (lit / 10) * (g.moves <= 3 ? 3 : 1) - 6
                : t[j] === C.DRAGON
                  ? 12
                  : 8;
    return s;
};
const BOTS = {
    hasard: (g, ms, rand) => ms[rand(ms.length)],
    glouton: (g, ms) =>
        ms.reduce((b, m) => (greedy(g, m) > greedy(g, b) ? m : b)),
    attentif: (g, ms) =>
        ms.reduce((b, m) => (careful(g, m) > careful(g, b) ? m : b)),
};
const play = (pick, seed, n, free) => {
    const rand = C.seeded(`m${seed}`);
    const choose = C.seeded(`c${seed}`);
    const g = C.create(rand, n);
    if (free) g.target = Infinity;
    let options = 0;
    while (!g.over) {
        const ms = moves(g);
        options += ms.length;
        const m = pick(g, ms, choose);
        C.swap(g, m[0], m[1], rand);
    }
    return { g, options };
};
const pct = (list, p) =>
    list[Math.min(list.length - 1, Math.floor(list.length * p))];

console.log(
    `XP marquée en ${C.level(1).moves} coups, sans objectif (niveau 20, ${GAMES} parties)`
);
for (const [name, pick] of Object.entries(BOTS)) {
    const scores = [];
    let options = 0,
        turns = 0;
    for (let s = 0; s < GAMES; s++) {
        const { g, options: o } = play(pick, s, 20, true);
        scores.push(g.score);
        options += o;
        turns += g.turns;
    }
    scores.sort((a, b) => a - b);
    console.log(
        `  ${name.padEnd(9)} XP : 1 sur 4 sous ${pct(scores, 0.25)}, médiane ${pct(scores, 0.5)}, 3 sur 4 sous ${pct(scores, 0.75)}` +
            `  | choix/coup ${(options / turns).toFixed(1)}  coups ${(turns / GAMES).toFixed(1)}`
    );
}

console.log("\nNiveaux réussis, et étoiles moyennes des niveaux réussis");
for (const n of [1, 3, 4, 5, 6, 7, 15, 16, 20, 30, 34, 39, 45, 51, 60]) {
    const lv = C.level(n);
    const row = Object.entries(BOTS).map(([name, pick]) => {
        let won = 0,
            stars = 0;
        const games = Math.max(60, Math.floor(GAMES / 3));
        for (let s = 0; s < games; s++) {
            const { g } = play(pick, `${n}-${s}`, n, false);
            if (g.reason === "won") {
                won += 1;
                stars += g.stars;
            }
        }
        return `${name} ${String(Math.round((won / games) * 100)).padStart(3)} % ${(stars / Math.max(1, won)).toFixed(1)}★`;
    });
    console.log(
        `  niveau ${String(n).padStart(2)}${lv.hard ? "*" : " "} ${lv.goal.kind.padEnd(6)} ${String(lv.target).padStart(4)}  ${row.join("   ")}`
    );
}
