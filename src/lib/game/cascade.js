// Les règles de Cascade, le jeu du plateau : 7 × 6 cases de fruits. On échange deux cases voisines pour réunir 4
// fruits identiques ou plus qui se touchent ; le groupe fusionne (il disparaît et rapporte de l'XP), ce qui est
// au-dessus tombe, de nouveaux fruits arrivent par le haut. Chaque niveau a un objectif (de l'XP, des fruits d'une
// sorte, des caisses à casser, des cages à ouvrir) à remplir en un nombre limité de coups, et vaut 1 à 3 étoiles.
//
// Autour de ça :
//  - les bonus (panier, fruit du dragon, pomme dorée), laissés par les gros groupes : on les déclenche en fusionnant
//    juste à côté d'eux ;
//  - les obstacles : un fruit en cage ne se déplace pas, une caisse en bois ne se déplace ni ne fusionne ; une fusion
//    à côté ouvre la cage, casse la caisse ;
//  - le mode bonus : les cases où un fruit disparaît s'allument (niveaux 1 à 3) ; quand une pomme dorée se
//    déclenche, chaque case allumée paie de l'XP selon son niveau, puis les lumières s'éteignent.
//
// Il n'y a qu'une monnaie : l'XP. Les fusions et le bonus en donnent, et l'XP remplit la barre du niveau.
//
// Fonctions pures, sans DOM ni stockage. Le moteur (engine.ts) tient la partie ; l'écran s'en
// sert pour refuser tout de suite un échange qui ne forme rien, puis il rejoue les étapes (`steps`) que swap() a
// renvoyées. Le hasard est injecté (`rand(n)` : un entier dans [0, n)).
//
// Le plateau est une liste de W × H cases, rangée par lignes (case i : ligne i / W, colonne i % W). Une case vaut une
// sorte de fruit (0 à TYPES - 1), CAISSE, ou un bonus (PANIER, DRAGON, POMME). `cage[i]` (1 : en cage) suit la
// case quand elle tombe. Un plateau sans échange possible est mélangé : seul le nombre de coups finit une partie.
import B from "./boxes.js";
import {
    BONUS,
    BULBS,
    DAILY,
    WORLDS,
    EXTRA_TURN,
    HEIGHT,
    MAX_LEVEL,
    MIN_GROUP,
    POINTS,
    SPECIALS,
    STARS,
    SYMBOLS,
    TYPES,
    WIDTH,
    WIN,
    level,
    worldOf,
} from "./content/cascade.js";

const W = WIDTH,
    H = HEIGHT,
    N = W * H;
/** Ce qui n'est pas un fruit, sur le plateau : la caisse en bois et les trois bonus. */
const CAISSE = -3,
    PANIER = -4,
    DRAGON = -5,
    POMME = -6;
const SPECIAL_OF = { basket: PANIER, dragon: DRAGON, gold: POMME };
const isBonus = (v) => v === PANIER || v === DRAGON || v === POMME;
/** La version de la partie gardée dans `prog.cascade`. Une partie d'une autre version (les parties libres, la marée
    de glace, la clé) ne se lit plus : il faut en commencer une. 7 : l'XP seule, la pomme dorée déclenche le bonus. */
const VERSION = 8;

// ---------- Hasard ----------

/* Un générateur sfc32 à partir d'une graine de 128 bits en hexadécimal. Pas cryptographique, mais la graine l'est
   (tirée par le serveur, jamais envoyée au navigateur) et elle change à chaque coup : le joueur ne peut pas
   prévoir les cases qui tombent. */
function seeded(hex) {
    /* Une graine qui n'est pas de l'hexadécimal (« 3x12 » dans les tests) est
       d'abord brassée : parseInt s'arrêtait au premier caractère inconnu, et
       des graines différentes donnaient la même suite. */
    const raw = String(hex);
    const s = /^[0-9a-f]{1,32}$/i.test(raw) ? raw.padEnd(32, "0") : mix(raw);
    let a = parseInt(s.slice(0, 8), 16) >>> 0,
        b = parseInt(s.slice(8, 16), 16) >>> 0;
    let c = parseInt(s.slice(16, 24), 16) >>> 0,
        d = parseInt(s.slice(24, 32), 16) >>> 0;
    const next = () => {
        a >>>= 0;
        b >>>= 0;
        c >>>= 0;
        d >>>= 0;
        const t = (a + b + d) >>> 0;
        d = (d + 1) >>> 0;
        a = b ^ (b >>> 9);
        b = (c + (c << 3)) >>> 0;
        c = (c << 21) | (c >>> 11);
        c = (c + t) >>> 0;
        return t / 4294967296;
    };
    // Quelques tours à vide : les premières sorties d'une graine faible se ressemblent.
    for (let i = 0; i < 12; i++) next();
    /** @param {number} n */
    return (n) => Math.floor(next() * n);
}

/** 128 bits tirés d'une chaîne quelconque (cyrb128), en hexadécimal. */
function mix(str) {
    let h1 = 1779033703,
        h2 = 3144134277,
        h3 = 1013904242,
        h4 = 2773480762;
    for (let i = 0; i < str.length; i++) {
        const k = str.charCodeAt(i);
        h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
        h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
        h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
        h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    }
    h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
    h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
    h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
    h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
    return [h1 ^ h2 ^ h3 ^ h4, h2 ^ h1, h3 ^ h1, h4 ^ h1]
        .map((x) => (x >>> 0).toString(16).padStart(8, "0"))
        .join("");
}

// ---------- Plateau ----------

/** Les voisines d'une case (par un côté). */
function neighbours(i) {
    const r = Math.floor(i / W),
        c = i % W,
        out = [];
    if (c > 0) out.push(i - 1);
    if (c < W - 1) out.push(i + 1);
    if (r > 0) out.push(i - W);
    if (r < H - 1) out.push(i + W);
    return out;
}
const adjacent = (a, b) => neighbours(a).includes(b);
/** Les 8 cases autour de i, et i elle-même. */
function square(i, r = 1) {
    const row = Math.floor(i / W),
        col = i % W,
        out = [];
    for (let y = row - r; y <= row + r; y++)
        for (let x = col - r; x <= col + r; x++)
            if (y >= 0 && y < H && x >= 0 && x < W) out.push(y * W + x);
    return out;
}

/** Les groupes de MIN_GROUP fruits identiques ou plus. Les bonus et les caisses n'en font jamais partie. */
function groups(board) {
    const out = [];
    const seen = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
        const k = board[i];
        if (seen[i] || k === null || k < 0) continue;
        const g = [i];
        seen[i] = 1;
        for (let q = 0; q < g.length; q++) {
            for (const j of neighbours(g[q])) {
                if (!seen[j] && board[j] === k) {
                    seen[j] = 1;
                    g.push(j);
                }
            }
        }
        if (g.length >= MIN_GROUP) out.push(g);
    }
    return out;
}

/** Une case qu'on ne peut pas déplacer : une caisse, un fruit en cage (ou une case vide). */
const fixed = (board, cage, i) =>
    board[i] === null || board[i] === CAISSE || !!cage?.[i];

/** Cet échange forme-t-il un groupe ? `cage` peut manquer (aucune cage). */
function swapMakes(board, a, b, cage) {
    if (!adjacent(a, b)) return false;
    if (fixed(board, cage, a) || fixed(board, cage, b) || board[a] === board[b])
        return false;
    const t = board.slice();
    [t[a], t[b]] = [t[b], t[a]];
    return groups(t).length > 0;
}

/** Un échange possible, [a, b], ou null. */
function findMove(board, cage) {
    for (let i = 0; i < N; i++) {
        for (const j of neighbours(i))
            if (j > i && swapMakes(board, i, j, cage)) return [i, j];
    }
    return null;
}

/** Le meilleur échange à montrer en indice : celui dont le groupe est le plus gros. */
function bestMove(board, cage) {
    let best = null,
        top = 0;
    for (let i = 0; i < N; i++) {
        for (const j of neighbours(i)) {
            if (j <= i || !swapMakes(board, i, j, cage)) continue;
            const t = board.slice();
            [t[i], t[j]] = [t[j], t[i]];
            const size = groups(t).reduce((s, g) => s + g.length, 0);
            if (size > top) {
                top = size;
                best = [i, j];
            }
        }
    }
    return best;
}

// ---------- Partie ----------

/** `n` cases différentes tirées parmi `from`. */
function pick(from, n, rand) {
    const pool = from.slice(),
        out = [];
    while (out.length < n && pool.length)
        out.push(pool.splice(rand(pool.length), 1)[0]);
    return out;
}

/** Une partie neuve, pour le niveau `n` : un plateau sans groupe déjà formé, avec ses cages et ses caisses, et au
    moins un échange possible. Les obstacles ne sont jamais sur la ligne du haut. */
function create(rand, n = 1) {
    const lv = level(n);
    let board, cage;
    const below = Array.from({ length: N - W }, (_, i) => i + W);
    do {
        board = Array.from({ length: N }, () => rand(TYPES));
        cage = Array(N).fill(0);
        const spots = pick(below, lv.crates + lv.cages, rand);
        spots.slice(0, lv.crates).forEach((i) => (board[i] = CAISSE));
        spots.slice(lv.crates).forEach((i) => (cage[i] = 1));
    } while (groups(board).length || !findMove(board, cage));
    return {
        v: VERSION,
        /** Le niveau joué, son monde (les objets du plateau), son objectif d'XP, et la chance qu'une caisse tombe. */
        level: lv.n,
        world: lv.world,
        /** Le défi du jour : sa date (AAAA-MM-JJ), sinon null. */
        daily: /** @type {null | string} */ (null),
        hard: lv.hard,
        /** L'objectif ({ kind, type }), la quantité à atteindre et où on en est (`done` ; pour « xp », c'est `score`). */
        goal: lv.goal,
        target: lv.target,
        done: 0,
        /** L'XP de la deuxième et de la troisième étoile, et les étoiles gagnées (0 tant que le niveau n'est pas réussi). */
        starsAt: lv.stars,
        stars: 0,
        crate: lv.crate,
        board,
        cage,
        lit: Array(N).fill(0),
        moves: lv.moves,
        score: 0,
        turns: 0,
        over: false,
        /** Pourquoi la partie s'est arrêtée : "won" (objectif atteint), "moves" (plus de coups), "daily" (le défi du
            jour est fini : il n'a pas d'objectif, seulement un score). */
        reason: /** @type {null | "won" | "moves" | "daily"} */ (null),
        /** Niveau réussi : les coups qui restaient. */
        left: 0,
    };
}

/** La date du jour sur l'appareil (AAAA-MM-JJ) : le défi change à minuit, heure locale. */
function dayKey(now) {
    const d = new Date(now);
    const p = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Le hasard du défi du jour : tiré de la date et du coup joué. Les mêmes échanges donnent donc les mêmes fruits
    qui tombent, pour tout le monde : c'est le même défi. */
const dailyRand = (day, turn) => seeded(`daily-${day}-${turn}`);

/* Le défi du jour : une partie comme les autres, mais son plateau vient de la date (le même partout ce jour-là), ses
   objets d'un monde qui tourne chaque jour, et elle n'a pas d'objectif qui l'arrête : on joue les DAILY.moves coups
   et on garde l'XP. Les médailles (bronze, argent, or) se lisent dans `starsAt`. */
function createDaily(day) {
    const rand = seeded(`daily-${day}`);
    const game = create(rand, DAILY.like);
    const ref = level(DAILY.like);
    const xp = ref.goal.kind === "xp" ? ref.target : ref.stars[0];
    const [bronze, silver, gold] = DAILY.medals.map(
        (k) => Math.round((xp * k) / 50) * 50
    );
    const days = Math.floor(Date.parse(`${day}T12:00:00Z`) / 86400000) || 0;
    game.daily = day;
    game.world = days % WORLDS.list.length;
    game.goal = { kind: "xp", type: null };
    game.target = bronze;
    game.starsAt = [silver, gold];
    game.moves = DAILY.moves;
    return game;
}

/** Une partie lisible (écrite par cette version), sinon null : il faudra en commencer une. */
const isGame = (g) =>
    !!g &&
    typeof g === "object" &&
    g.v === VERSION &&
    Array.isArray(g.board) &&
    g.board.length === N &&
    Array.isArray(g.cage) &&
    g.cage.length === N;

/* La chute : dans chaque colonne, les cases restantes descendent (avec leur cage), de nouvelles arrivent par le
   haut. `drop[i]` : de combien de lignes la case i est tombée (0 : pas bougé), pour l'animation. Une caisse ou un bonus
   arrive de temps en temps.

   Les nouveaux fruits sont choisis AVANT d'être montrés : si le plateau n'a plus d'échange possible, on les retire
   jusqu'à en trouver une donne qui en laisse un. */
function fall(game, rand) {
    const board = game.board;
    const cage = game.cage;
    const drop = Array(N).fill(0);
    const fresh = [];
    for (let c = 0; c < W; c++) {
        const col = [];
        for (let r = H - 1; r >= 0; r--) {
            const v = board[r * W + c];
            if (v !== null) col.push({ v, r, f: cage[r * W + c] });
        }
        for (let r = H - 1, k = 0; r >= 0; r--, k++) {
            const i = r * W + c;
            if (k < col.length) {
                board[i] = col[k].v;
                cage[i] = col[k].f;
                drop[i] = r - col[k].r;
                continue;
            }
            fresh.push(i);
            cage[i] = 0;
            drop[i] = H - col.length;
            const x = rand(1000);
            const b = SPECIALS.basket.drop,
                d = b + SPECIALS.dragon.drop,
                g = d + SPECIALS.gold.drop;
            if (x < b) board[i] = PANIER;
            else if (x < d) board[i] = DRAGON;
            else if (x < g) board[i] = POMME;
            else if (rand(1000) < (game.crate ?? 0) * 1000) board[i] = CAISSE;
            else board[i] = rand(TYPES);
        }
    }
    if (!groups(board).length && !findMove(board, cage)) {
        const idx = fresh.filter((i) => board[i] >= 0);
        for (let t = 0; t < 400 && idx.length; t++) {
            const c = board.slice();
            idx.forEach((i) => (c[i] = rand(TYPES)));
            if (!groups(c).length && findMove(c, cage)) {
                idx.forEach((i) => (board[i] = c[i]));
                break;
            }
        }
    }
    return { drop, fresh };
}

/** La sorte de fruit la plus présente sur le plateau (pour un fruit du dragon déclenché sans fusion à côté). */
function commonest(board) {
    const count = Array(TYPES).fill(0);
    for (const v of board) if (v !== null && v >= 0) count[v] += 1;
    return count.indexOf(Math.max(...count));
}

/* Les bonus se déclenchent. `queue` : [case du bonus, sorte de fruit fusionnée à côté (ou null)]. Le panier touche
   les 8 cases autour de lui ; le fruit du dragon tous les fruits de la sorte ; la pomme dorée lance le mode bonus
   (`gold` : au moins une s'est déclenchée). Un bonus touché par une explosion se déclenche à son tour. Renvoie les
   cases emportées (bonus compris) et la liste des bonus déclenchés, pour l'écran. */
function trigger(game, queue) {
    const hit = new Set();
    const fired = [];
    const done = new Set();
    let gold = false;
    for (let q = 0; q < queue.length; q++) {
        const [i, type] = queue[q];
        if (done.has(i) || !isBonus(game.board[i])) continue;
        done.add(i);
        const kind = game.board[i];
        hit.add(i);
        let cells = [];
        if (kind === PANIER) cells = square(i, 1);
        else if (kind === DRAGON) {
            const k = type ?? commonest(game.board);
            for (let j = 0; j < N; j++) if (game.board[j] === k) cells.push(j);
        } else gold = true;
        // `cells` : ce que ce bonus touche, pour que l'écran trace ses rayons (fruit du dragon).
        fired.push({ i, kind, cells: cells.filter((j) => j !== i) });
        for (const j of cells) {
            if (game.board[j] === null) continue;
            hit.add(j);
            if (isBonus(game.board[j]) && !done.has(j)) queue.push([j, type]);
        }
    }
    return { hit, fired, gold };
}

/* Fait disparaître un ensemble de cases (un groupe et ce que les bonus emportent, ou une explosion) : chacune
   s'allume d'un niveau et rapporte des points, les cages s'ouvrent, les caisses cassent, tout retombe. `around` :
   les cases dont les voisines en cage ou en caisse sont libérées (celles du groupe). `keep` : les cases qui
   deviennent un bonus au lieu de disparaître. Étapes « boom » puis « fall ». */
function pop(
    game,
    rand,
    steps,
    {
        cells,
        around = [],
        fired = [],
        made = [],
        chain = 1,
        blast = [],
        extra = 0,
    }
) {
    const set = new Set(cells);
    for (const i of set) {
        if (game.board[i] !== CAISSE)
            game.lit[i] = Math.min(MAX_LEVEL, game.lit[i] + 1);
    }
    const broke = new Set();
    for (const i of around) {
        for (const j of neighbours(i))
            if (game.board[j] === CAISSE || game.cage[j]) broke.add(j);
    }
    for (const i of set)
        if (game.cage[i] || game.board[i] === CAISSE) broke.add(i);
    const keep = new Set(made.map((m) => m.i));
    const gone = [...set].filter(
        (i) => !game.cage[i] && game.board[i] !== CAISSE && !keep.has(i)
    );
    // L'XP (POINTS) : chaque fruit qui disparaît, celui qui devient un bonus aussi ; le supplément des gros
    // groupes ; le rang de la vague.
    const wave = POINTS.chain[Math.min(chain, POINTS.chain.length) - 1];
    const gain = Math.round(
        ((gone.length + keep.size) * POINTS.cell + extra) * wave
    );
    game.score += gain;
    // L'objectif avance : les fruits de la sorte demandée qui fusionnent, les caisses cassées, les cages ouvertes.
    const kind = game.goal?.kind;
    if (kind === "fruit") {
        for (const i of [...gone, ...keep])
            if (game.board[i] === game.goal.type) game.done += 1;
    } else if (kind === "crates") {
        for (const i of broke) if (game.board[i] === CAISSE) game.done += 1;
    } else if (kind === "cages") {
        for (const i of broke) if (game.cage[i]) game.done += 1;
    }
    steps.push({
        t: "boom",
        cells: gone,
        lit: game.lit.slice(),
        broke: [...broke],
        /** Les cases emportées par un bonus (en plus du groupe), les bonus déclenchés, ceux qui naissent. */
        blast,
        fired,
        made,
        /** L'XP de cette vague et le total après coup. */
        gain,
        score: game.score,
        done: game.done,
    });
    for (const i of gone) game.board[i] = null;
    for (const i of broke) {
        if (game.board[i] === CAISSE) game.board[i] = null;
        game.cage[i] = 0;
    }
    for (const m of made) game.board[m.i] = m.kind;
    const f = fall(game, rand);
    steps.push({
        t: "fall",
        board: game.board.slice(),
        cage: game.cage.slice(),
        drop: f.drop,
    });
    return f.fresh;
}

/* Les vagues : tant qu'il y a des groupes, ils fusionnent, puis tout tombe. Un gros groupe laisse un bonus à la place
   de la case déplacée ; un bonus qui touche un groupe par un côté se déclenche. `moved` : les deux cases de
   l'échange (première vague). */
function resolve(game, rand, steps, moved = []) {
    let chain = 0,
        biggest = 0,
        gold = false;
    const fresh = [];
    for (;;) {
        const gs = groups(game.board);
        if (!gs.length) break;
        chain += 1;
        const cells = new Set(gs.flat());
        for (const g of gs) biggest = Math.max(biggest, g.length);
        steps.push({ t: "link", cells: [...cells], chain });

        const made = [];
        const queue = [];
        for (const g of gs) {
            const type = game.board[g[0]];
            for (const i of g) {
                for (const j of neighbours(i))
                    if (isBonus(game.board[j])) queue.push([j, type]);
            }
            const kind =
                g.length >= SPECIALS.gold.make
                    ? POMME
                    : g.length >= SPECIALS.dragon.make
                      ? DRAGON
                      : g.length >= SPECIALS.basket.make
                        ? PANIER
                        : null;
            if (kind === null) continue;
            const ok = (i) => !game.cage[i] && !made.some((m) => m.i === i);
            const at =
                (chain === 1
                    ? moved.find((i) => g.includes(i) && ok(i))
                    : undefined) ?? g.find(ok);
            if (at !== undefined) made.push({ i: at, kind });
        }
        const { hit, fired, gold: g } = trigger(game, queue);
        gold ||= g;
        const blast = [...hit].filter((i) => !cells.has(i));
        // Un bonus n'emporte jamais la case qui est en train d'en devenir un.
        fresh.push(
            ...pop(game, rand, steps, {
                cells: [...cells, ...blast],
                around: [...cells],
                fired,
                made,
                chain,
                blast,
                extra: gs.reduce(
                    (x, g) => x + (g.length - MIN_GROUP) * POINTS.extra,
                    0
                ),
            })
        );
    }
    return { chain, biggest, fresh, gold };
}

/* Le mode bonus : une pomme dorée s'est déclenchée. Chaque case allumée paie de l'XP selon son niveau (BONUS.xp),
   toutes sans exception, puis les lumières s'éteignent. Les fruits restent en place. Étape « bonus ». */
function payBonus(game, steps) {
    const prizes = [];
    let gain = 0;
    for (let i = 0; i < N; i++) {
        if (!game.lit[i]) continue;
        const xp = BONUS.xp[Math.min(MAX_LEVEL, game.lit[i])];
        prizes.push({ i, level: game.lit[i], xp });
        gain += xp;
    }
    game.score += gain;
    game.lit.fill(0);
    steps.push({ t: "bonus", prizes, gain, score: game.score });
}

/* Un coup entier : les vagues, puis le mode bonus si une pomme dorée s'est déclenchée en route. */
function run(game, rand, steps, moved) {
    const r = resolve(game, rand, steps, moved);
    if (r.gold) payBonus(game, steps);
    return r;
}

/** Mélange les fruits libres (ni en cage, ni caisse, ni bonus) jusqu'à trouver un plateau sans groupe tout
    fait et avec au moins un échange possible. Renvoie faux si aucun mélange n'y arrive. */
function shuffle(game, rand, steps) {
    const idx = [];
    for (let i = 0; i < N; i++)
        if (game.board[i] >= 0 && !game.cage[i]) idx.push(i);
    for (let t = 0; t < 200 && idx.length > 1; t++) {
        const vals = idx.map((i) => game.board[i]);
        for (let k = vals.length - 1; k > 0; k--) {
            const j = rand(k + 1);
            [vals[k], vals[j]] = [vals[j], vals[k]];
        }
        const c = game.board.slice();
        idx.forEach((i, k) => (c[i] = vals[k]));
        if (!groups(c).length && findMove(c, game.cage)) {
            game.board = c;
            steps.push({ t: "shuffle", board: c.slice() });
            return true;
        }
    }
    return false;
}

/** Où en est l'objectif : l'XP pour un niveau « xp », sinon ce qui a été récolté, cassé ou ouvert. */
const progress = (game) =>
    game.goal?.kind && game.goal.kind !== "xp" ? game.done : game.score;

const end = (game, reason, steps) => {
    game.over = true;
    game.reason = reason;
    steps.push({ t: "end", reason });
};

/**
 * Joue un échange : les cases a et b (voisines). Modifie `game` et renvoie les étapes à montrer. Un échange qui ne forme aucun groupe est refusé : il ne coûte rien, l'écran le refuse
 * d'ailleurs avant d'appeler les règles.
 */
function swap(game, a, b, rand) {
    if (!isGame(game) || game.over)
        throw new B.BoxError("api.cascadeOver", 409);
    if (
        !Number.isInteger(a) ||
        !Number.isInteger(b) ||
        a < 0 ||
        b < 0 ||
        a >= N ||
        b >= N ||
        !adjacent(a, b)
    )
        throw new B.BoxError("api.invalidAction");
    if (fixed(game.board, game.cage, a) || fixed(game.board, game.cage, b))
        throw new B.BoxError("api.cascadeBlocked", 409);
    if (!swapMakes(game.board, a, b, game.cage))
        throw new B.BoxError("api.cascadeNoGroup", 409);

    // Le défi du jour tire ses fruits de la date et du numéro du coup : le même pour tout le monde.
    if (game.daily) rand = dailyRand(game.daily, game.turns);
    const steps = [];
    game.moves -= 1;
    game.turns += 1;
    [game.board[a], game.board[b]] = [game.board[b], game.board[a]];
    steps.push({ t: "swap", a, b });

    const r = run(game, rand, steps, [a, b]);
    if (r.chain >= EXTRA_TURN.chain || r.biggest >= EXTRA_TURN.group) {
        game.moves += 1;
        steps.push({ t: "extra", moves: game.moves });
    }
    // Le défi du jour se joue jusqu'au dernier coup : seul le score compte.
    if (game.daily) {
        if (game.moves > 0) return keepGoing(game, rand, steps);
        game.left = 0;
        game.stars =
            game.score >= game.target
                ? 1 + game.starsAt.filter((x) => game.score >= x).length
                : 0;
        end(game, "daily", steps);
        return { steps };
    }
    const won = progress(game) >= game.target;
    if (won || game.moves <= 0) {
        game.left = Math.max(0, game.moves);
        game.moves = 0;
        if (won) {
            // Chaque coup restant devient de l'XP, puis on compte les étoiles : une pour le niveau réussi, les
            // deux autres à l'XP.
            if (game.left > 0) {
                const gain = game.left * STARS.perMove;
                game.score += gain;
                steps.push({
                    t: "left",
                    left: game.left,
                    gain,
                    score: game.score,
                });
            }
            game.stars = 1 + game.starsAt.filter((x) => game.score >= x).length;
        }
        end(game, won ? "won" : "moves", steps);
        return { steps };
    }
    return keepGoing(game, rand, steps);
}

/** La partie continue : sans échange possible, les fruits libres sont mélangés. */
function keepGoing(game, rand, steps) {
    // Plus aucun échange : les fruits libres sont mélangés.
    if (!findMove(game.board, game.cage) && !shuffle(game, rand, steps)) {
        // Rien à faire (presque tout est en cage) : les obstacles s'ouvrent, la partie continue.
        game.cage.fill(0);
        for (let i = 0; i < N; i++)
            if (game.board[i] === CAISSE) game.board[i] = rand(TYPES);
        steps.push({
            t: "shuffle",
            board: game.board.slice(),
            cage: game.cage.slice(),
        });
        run(game, rand, steps);
    }
    return { steps };
}

// ---------- Niveaux, ampoules ----------

/* Ce qui dure d'une partie à l'autre vit dans `prog.cz` : le niveau où on en est et les ampoules (un indice en coûte
   une). */
function meta(prog) {
    if (
        !prog.cz ||
        typeof prog.cz !== "object" ||
        typeof prog.cz.level !== "number"
    )
        prog.cz = { level: 1, bulbs: BULBS.start };
    prog.cz.bulbs ??= BULBS.start;
    // Les étoiles gagnées, par niveau (le meilleur essai).
    if (!prog.cz.stars || typeof prog.cz.stars !== "object") prog.cz.stars = {};
    return prog.cz;
}

/** Le défi du jour de l'appareil, tel qu'il est : déjà joué aujourd'hui ou pas, le meilleur score du jour et ses
    médailles, le nombre d'essais. */
function dailyInfo(prog, now) {
    const day = dayKey(now);
    const d = prog.daily && prog.daily.day === day ? prog.daily : null;
    return {
        day,
        played: !!d,
        done: !!d?.done,
        score: d?.score ?? 0,
        stars: d?.stars ?? 0,
        tries: d?.tries ?? (d ? 1 : 0),
    };
}

/** Commence un essai du défi du jour. Les essais sont libres (3 décembre 2026) : le plateau et les fruits qui
    tombent viennent de la date, chaque essai repart donc du même défi, et rejouer revient à chercher de meilleurs
    échanges. Le jour garde le meilleur score et les meilleures médailles. Une partie de niveau en cours est
    abandonnée : on la rejoue sans rien perdre, il n'y a pas de vies. */
function startDaily(prog, now) {
    const day = dayKey(now);
    const d = prog.daily && prog.daily.day === day ? prog.daily : null;
    prog.daily = {
        day,
        score: d?.score ?? 0,
        stars: d?.stars ?? 0,
        done: !!d?.done,
        tries: (d?.tries ?? (d ? 1 : 0)) + 1,
    };
    prog.cascade = createDaily(day);
    return prog.cascade;
}

/** Pour l'affichage : le niveau à jouer et son objectif, les ampoules. */
function info(prog) {
    const m = meta(prog);
    return {
        level: m.level,
        next: level(m.level),
        /** Le monde du niveau à jouer, et les étoiles de chaque niveau pour la carte. */
        world: worldOf(m.level).index,
        bulbs: m.bulbs,
        /** Les étoiles par niveau, et leur total. */
        stars: m.stars,
        starsTotal: Object.values(m.stars).reduce((s, x) => s + x, 0),
    };
}

/** Un indice : il coûte une ampoule. Renvoie l'échange à montrer. */
function hint(prog, game) {
    const m = meta(prog);
    if (!isGame(game) || game.over)
        throw new B.BoxError("api.cascadeOver", 409);
    const move = bestMove(game.board, game.cage);
    if (!move) throw new B.BoxError("api.cascadeNoHint", 409);
    if (m.bulbs < 1) throw new B.BoxError("api.cascadeNoBulb", 409);
    m.bulbs -= 1;
    return { move, bulbs: m.bulbs };
}

/* La fin d'une partie : réussie, on garde ses étoiles et on passe au niveau suivant, avec une ampoule de plus. Ratée, rien ne se perd : on
   rejoue le même niveau. Appelée une fois, par le moteur. */
function finish(prog, game) {
    const m = meta(prog);
    if (game.daily) {
        // Le défi du jour : le meilleur essai du jour (score et médailles) reste jusqu'au lendemain.
        const d = prog.daily?.day === game.daily ? prog.daily : null;
        prog.daily = {
            day: game.daily,
            score: Math.max(d?.done ? d.score : 0, game.score),
            stars: Math.max(d?.done ? d.stars : 0, game.stars),
            done: true,
            tries: d?.tries ?? 1,
        };
        return game;
    }
    if (game.reason !== "won") return game;
    // L'ampoule ne vient qu'à la première réussite : rejouer un niveau pour ses étoiles n'en redonne pas.
    const first = !m.stars[game.level];
    m.stars[game.level] = Math.max(m.stars[game.level] ?? 0, game.stars || 1);
    m.level = Math.max(m.level, game.level + 1);
    if (first) m.bulbs = Math.min(WIN.bulbsMax, m.bulbs + 1);
    return game;
}

const api = {
    VERSION,
    W,
    H,
    N,
    CAISSE,
    PANIER,
    DRAGON,
    POMME,
    SPECIAL_OF,
    SPECIALS,
    TYPES,
    POINTS,
    BONUS,
    STARS,
    MIN_GROUP,
    MAX_LEVEL,
    EXTRA_TURN,
    SYMBOLS,
    WIN,
    BULBS,
    level,
    worldOf,
    WORLDS,
    DAILY,
    dayKey,
    createDaily,
    dailyInfo,
    startDaily,
    isBonus,
    seeded,
    neighbours,
    adjacent,
    square,
    fixed,
    groups,
    swapMakes,
    findMove,
    bestMove,
    create,
    isGame,
    fall,
    resolve,
    payBonus,
    progress,
    swap,
    meta,
    info,
    hint,
    finish,
};
export default api;
