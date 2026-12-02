// Les règles des boîtes : tirage, boîtes gratuites, calendrier, missions, séries, niveaux et échange.
//
// Holo Worlds n'a plus d'éclats (27.11.2026, « je sais pas à quoi ça sert ») : ni gain à l'ouverture, ni
// fabrication d'objet. Un ancien état qui en garde (`prog.shards`) les perd au chargement (load).
//
// Fonctions pures, sans DOM ni base de données : le serveur les appelle pour décider (src/lib/game-server/boxes.ts),
// le navigateur pour afficher (chances, minuterie) et pour vérifier un tirage (page Équité). L'heure est injectable
// (`now`, en millisecondes) et le hasard aussi (`randInt(n)` : un entier dans [0, n)), pour les tests et pour
// l'équité vérifiable : au serveur, randInt sort du flux HMAC du joueur (src/lib/store/fair.ts).
//
// L'état manipulé est celui du serveur : { balance, prog }. `balance` est le solde, en centimes entiers (1250 =
// 12.50) ; `prog` tout le reste
// (pile de boîtes, collection, minuterie, calendrier, missions…). Les deux vivent dans le même item DynamoDB : ils
// sont toujours écrits ensemble (src/lib/store/game-state.ts).
//
// Le tirage est honnête, et c'est une règle de conception : l'objet est tiré avec exactement les chances affichées,
// puis l'animation montre ce résultat. Jamais de faux « presque gagné », jamais de chance qui baisse après un gros
// tirage, jamais de chance qui dépend de ce que le joueur possède déjà.
import {
    BOX_ALIASES,
    BOXES,
    CALENDAR,
    FREE,
    LEVEL_BOXES,
    LEVEL_STEP,
    MISSION_BONUS,
    MISSIONS,
    ODDS_BASIS,
    PILE_MAX,
    RARITIES,
    RARITY_FLOOR,
    RETURN_RATE,
    SERIES,
    SERIES_REWARD,
    START,
    TIER_RATIO,
} from "./content/boxes.js";

/** La version de `prog` écrite par ce module. Un état plus ancien (le casino, les boîtes en pièces de la v1) est
    remplacé au chargement : la v3 passe aux centimes et aux boîtes à liste propre. */
const VERSION = 3;
const BASIS = ODDS_BASIS;

/** Une erreur de règle : `code` est une clé de messages/game.<langue>.json (espace « api »). */
export class BoxError extends Error {
    constructor(code, status = 400) {
        super(code);
        this.name = "BoxError";
        this.code = code;
        this.status = status;
    }
}

// ---------- Catalogue ----------

/** La rareté d'un objet d'après sa valeur seule (couleur dans la collection). */
const rarityOfValue = (value) => {
    let out = RARITIES[0];
    for (const r of RARITIES) if (value >= RARITY_FLOOR[r]) out = r;
    return out;
};

const BOX_BY_ID = Object.fromEntries(BOXES.map((b) => [b.id, b]));
const ITEMS = SERIES.flatMap((s) =>
    s.items.map((it) => ({
        ...it,
        rarity: rarityOfValue(it.value),
        series: s.id,
    }))
);
const ITEM_BY_ID = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
const SERIES_BY_ID = Object.fromEntries(SERIES.map((s) => [s.id, s]));
const BY_RARITY = Object.fromEntries(
    RARITIES.map((r) => [r, ITEMS.filter((it) => it.rarity === r)])
);
const rarityRank = (r) => RARITIES.indexOf(r);
/** Les boîtes qui contiennent un objet, de la moins chère à la plus chère. */
const BOXES_OF = Object.fromEntries(
    ITEMS.map((it) => [
        it.id,
        BOXES.filter((b) => b.pool.some((p) => p.item === it.id)).map(
            (b) => b.id
        ),
    ])
);

/** La lumière d'une ouverture : la valeur de l'objet comparée au prix de la boîte. Une boîte offerte (prix 0)
    reprend la rareté de l'objet. */
function tierOf(boxId, itemId) {
    const box = BOX_BY_ID[boxId],
        it = ITEM_BY_ID[itemId];
    if (!it) return RARITIES[0];
    if (!box || !box.price) return it.rarity;
    const ratio = it.value / box.price;
    let out = RARITIES[0];
    for (const r of RARITIES.slice(1)) if (ratio >= TIER_RATIO[r]) out = r;
    return out;
}

/** La chance d'obtenir un objet précis dans une boîte, en %. */
function itemChance(boxId, itemId) {
    const p = BOX_BY_ID[boxId]?.pool.find((x) => x.item === itemId);
    return p ? (p.odds / BASIS) * 100 : 0;
}
/** La valeur moyenne d'une boîte, en centimes : ce qu'elle rapporte en moyenne si on échange tout ce qu'elle donne. */
const boxValue = (boxId) => {
    const box = BOX_BY_ID[boxId];
    if (!box) return 0;
    return Math.round(
        box.pool.reduce(
            (sum, p) => sum + (p.odds / BASIS) * ITEM_BY_ID[p.item].value,
            0
        )
    );
};
/** La chance, en %, qu'une boîte donne un objet qui vaut plus que son prix. */
const winChance = (boxId) => {
    const box = BOX_BY_ID[boxId];
    if (!box || !box.price) return 0;
    return (
        (box.pool.reduce(
            (s, p) => s + (ITEM_BY_ID[p.item].value > box.price ? p.odds : 0),
            0
        ) /
            BASIS) *
        100
    );
};
/** La chance d'une rareté (celle des objets) dans une boîte, en %. */
const rarityChance = (boxId, rarity) =>
    ((BOX_BY_ID[boxId]?.pool.reduce(
        (s, p) => s + (ITEM_BY_ID[p.item].rarity === rarity ? p.odds : 0),
        0
    ) ?? 0) /
        BASIS) *
    100;
/** La valeur d'une série (un exemplaire de chaque objet), en centimes. */
const seriesValue = (seriesId) =>
    (SERIES_BY_ID[seriesId]?.items ?? []).reduce((s, it) => s + it.value, 0);
/** La récompense d'une série complète : une part de sa valeur, arrondie aux 10 centimes, et une boîte. */
const seriesReward = (seriesId) => ({
    coins: Math.max(
        10,
        Math.round((seriesValue(seriesId) * SERIES_REWARD.share) / 10) * 10
    ),
    box: SERIES_REWARD.box,
});

// ---------- Tirage ----------

/* Un seul entier par boîte, dans [0, 100000) : on parcourt la liste de la boîte dans l'ordre du contenu jusqu'à
   tomber dans la tranche d'un objet. C'est tout le tirage : la page Équité le refait à l'identique avec la même
   graine. */
function drawItem(box, randInt) {
    let x = randInt(BASIS);
    for (const p of box.pool) {
        x -= p.odds;
        if (x < 0) return ITEM_BY_ID[p.item];
    }
    return ITEM_BY_ID[box.pool[box.pool.length - 1].item];
}

/** Un hasard local, pour les tests et pour le navigateur (jamais pour un vrai tirage au serveur). */
function cryptoRandInt(n) {
    const limit = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    do globalThis.crypto.getRandomValues(buf);
    while (buf[0] >= limit);
    return buf[0] % n;
}

// ---------- Jours et heures ----------

/** Le jour (UTC) d'un instant : 2026-11-24. Les missions et le calendrier changent à minuit UTC. */
const dayKey = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
/** Minuit UTC suivant, pour afficher « nouvelles missions dans… ». */
const nextDayAt = (now = Date.now()) => {
    const d = new Date(now);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
};

// ---------- État ----------

function freshMissions(day) {
    return {
        day,
        done: /** @type {Record<string, number>} */ ({}),
        claimed: /** @type {string[]} */ ([]),
        bonus: false,
    };
}

/** Un état neuf : quelques boîtes pour commencer, une boîte gratuite qui se recharge déjà. */
function create(now = Date.now()) {
    return {
        v: VERSION,
        pile: [...START.pile],
        inv: /** @type {Record<string, number>} */ ({}),
        xp: 0,
        free: { at: now, stock: 0 },
        cal: { day: /** @type {string | null} */ (null), step: 0 },
        mis: freshMissions(dayKey(now)),
        series: /** @type {string[]} */ ([]),
        stats: {
            opened: 0,
            byRarity: /** @type {Record<string, number>} */ ({}),
            best: /** @type {string | null} */ (null),
            exchanged: 0,
        },
        since: dayKey(now),
    };
}

/** Est-ce un état écrit par ce module ? Sinon (ancien casino, rien du tout), il faut en créer un. */
const isCurrent = (saved) =>
    !!saved && typeof saved === "object" && saved.v === VERSION;

/* Complète un état écrit par une version plus ancienne de ce module : un champ ajouté plus tard prend sa valeur
   neuve, sans toucher au reste. */
function load(saved, now = Date.now()) {
    if (!isCurrent(saved)) return create(now);
    const base = create(now);
    const p = { ...base, ...saved };
    p.free = { ...base.free, ...saved.free };
    p.cal = { ...base.cal, ...saved.cal };
    p.mis = { ...base.mis, ...saved.mis };
    p.stats = { ...base.stats, ...saved.stats };
    p.inv = { ...saved.inv };
    // Une boîte à thème d'avant le 25 novembre 2026 devient la boîte au même prix.
    p.pile = (saved.pile || [])
        .map((id) => BOX_ALIASES[id] ?? id)
        .filter((id) => BOX_BY_ID[id]);
    p.series = [...(saved.series || [])];
    delete p.shards;
    return p;
}

/* Remet l'état à l'heure : la minuterie des boîtes gratuites et les missions du jour. Appelé avant chaque action et
   chaque lecture ; ne fait rien de visible si rien n'a changé. */
function refresh(prog, now = Date.now()) {
    const f = prog.free;
    while (f.stock < FREE.max && now - f.at >= FREE.everyMs) {
        f.stock += 1;
        f.at += FREE.everyMs;
    }
    // Réserve pleine : la minuterie attend. Elle repart du moment où le joueur en prend une.
    if (f.stock >= FREE.max) f.at = now;
    const today = dayKey(now);
    if (prog.mis.day !== today) prog.mis = freshMissions(today);
    return prog;
}

/** La minuterie, pour l'affichage : combien de boîtes attendent, et quand arrive la suivante. */
function freeInfo(prog) {
    const { stock, at } = prog.free;
    return {
        stock,
        max: FREE.max,
        nextAt: stock >= FREE.max ? null : at + FREE.everyMs,
        box: FREE.box,
    };
}

// ---------- Niveau ----------

/** Le niveau atteint avec `xp`, l'XP dans ce niveau et ce qu'il faut pour le suivant. */
function levelInfo(xp) {
    let level = 1,
        left = xp;
    while (left >= LEVEL_STEP * level) {
        left -= LEVEL_STEP * level;
        level += 1;
    }
    return { level, into: left, need: LEVEL_STEP * level };
}
/** La boîte offerte en atteignant le niveau `level`. */
const levelBox = (level) =>
    level % 10 === 0
        ? LEVEL_BOXES.tenth
        : level % 5 === 0
          ? LEVEL_BOXES.fifth
          : LEVEL_BOXES.every;

// ---------- Pile ----------

function pushBoxes(prog, ids) {
    // Une récompense n'est jamais perdue : la pile peut dépasser le plafond, seul l'achat le respecte.
    prog.pile.unshift(...ids);
}

function addReward(state, reward) {
    const out = { coins: 0, boxes: [] };
    if (reward.coins) {
        state.balance += reward.coins;
        out.coins = reward.coins;
    }
    if (reward.box) {
        pushBoxes(state.prog, [reward.box]);
        out.boxes.push(reward.box);
    }
    return out;
}

/** Prendre la boîte gratuite qui attend. */
function claimFree(state, now = Date.now()) {
    const prog = refresh(state.prog, now);
    if (prog.free.stock < 1) throw new BoxError("api.freeBoxNotReady", 409);
    if (prog.free.stock >= FREE.max) prog.free.at = now;
    prog.free.stock -= 1;
    pushBoxes(prog, [FREE.box]);
    bumpMission(prog, "free");
    return { box: FREE.box };
}

/** La récompense du calendrier, une fois par jour. */
function claimDaily(state, now = Date.now()) {
    const prog = refresh(state.prog, now);
    const today = dayKey(now);
    if (prog.cal.day === today)
        throw new BoxError("api.alreadyClaimedToday", 409);
    const step = prog.cal.step % CALENDAR.length;
    const reward = addReward(state, CALENDAR[step]);
    prog.cal = { day: today, step: (step + 1) % CALENDAR.length };
    return { step, ...reward };
}
/** Le calendrier, pour l'affichage : la case du jour et si elle est déjà prise. */
const calendarInfo = (prog, now = Date.now()) => ({
    step: prog.cal.step % CALENDAR.length,
    claimed: prog.cal.day === dayKey(now),
    days: CALENDAR,
});

/** Acheter une boîte avec des pièces. */
function buy(state, boxId, count = 1) {
    const box = BOX_BY_ID[boxId];
    if (!box || !box.shop) throw new BoxError("api.unknownBox", 404);
    if (!Number.isInteger(count) || count < 1 || count > 10)
        throw new BoxError("api.invalidAction");
    if (state.prog.pile.length + count > PILE_MAX)
        throw new BoxError("api.pileFull", 409);
    const cost = box.price * count;
    if (state.balance < cost) throw new BoxError("api.notEnoughBalance", 402);
    state.balance -= cost;
    pushBoxes(state.prog, Array(count).fill(boxId));
    return { box: boxId, count, cost };
}

// ---------- Ouvrir ----------

/* Ouvre la boîte de la pile à la position `index` (celle que le joueur a devant lui), avec `boxId` pour vérifier
   qu'on parle bien de la même : deux onglets pourraient sinon ouvrir chacun une boîte différente de celle montrée.
   `draw` est un hasard `randInt(n)`, ou l'objet déjà tiré : le serveur tire une seule fois, avant sa boucle
   d'écriture (apply peut rejouer cette fonction, le tirage ne doit pas changer d'une tentative à l'autre). */
function open(state, { index, boxId }, draw, now = Date.now()) {
    const prog = refresh(state.prog, now);
    if (!Number.isInteger(index) || index < 0 || index >= prog.pile.length)
        throw new BoxError("api.noBoxToOpen", 409);
    if (prog.pile[index] !== boxId) throw new BoxError("api.noBoxToOpen", 409);
    const box = BOX_BY_ID[boxId];
    prog.pile.splice(index, 1);

    const item =
        typeof draw === "function" ? drawItem(box, draw) : ITEM_BY_ID[draw?.id];
    if (!item || !box.pool.some((p) => p.item === item.id))
        throw new BoxError("api.invalidAction");
    const count = (prog.inv[item.id] || 0) + 1;
    prog.inv[item.id] = count;

    const st = prog.stats;
    st.opened += 1;
    st.byRarity[item.rarity] = (st.byRarity[item.rarity] || 0) + 1;
    if (!st.best || item.value > (ITEM_BY_ID[st.best]?.value ?? 0))
        st.best = item.id;

    const before = levelInfo(prog.xp).level;
    prog.xp += box.xp;
    const after = levelInfo(prog.xp).level;
    const levels = [];
    for (let l = before + 1; l <= after; l++) {
        const b = levelBox(l);
        pushBoxes(prog, [b]);
        levels.push({ level: l, box: b });
    }
    bumpMission(prog, "open");

    return {
        box: boxId,
        item: item.id,
        // La lumière de l'ouverture (valeur comparée au prix de la boîte) ; la rareté de l'objet est itemRarity.
        rarity: tierOf(boxId, item.id),
        itemRarity: item.rarity,
        value: item.value,
        series: item.series,
        isNew: count === 1,
        count,
        xp: box.xp,
        levels,
        seriesDone:
            count === 1 &&
            seriesComplete(prog, item.series) &&
            !prog.series.includes(item.series),
    };
}

// ---------- Échange ----------

/** Échanger des doublons contre des pièces. Le dernier exemplaire reste toujours : la collection ne recule jamais.
    `prices` : le cours de référence du marché (src/lib/game/market.js), en centimes ; à défaut, la valeur de base. */
/** @param {any} state @param {string} itemId @param {number} [qty] @param {Record<string, number>} [prices] */
function exchange(state, itemId, qty = 1, prices) {
    const it = ITEM_BY_ID[itemId];
    const have = state.prog.inv[itemId] || 0;
    if (!it) throw new BoxError("api.itemNotOwned", 404);
    if (!Number.isInteger(qty) || qty < 1 || have - qty < 1)
        throw new BoxError("api.onlyDuplicates", 409);
    state.prog.inv[itemId] = have - qty;
    const coins = (prices?.[itemId] ?? it.value) * qty;
    state.balance += coins;
    state.prog.stats.exchanged += qty;
    bumpMission(state.prog, "exchange", qty);
    return { item: itemId, qty, coins };
}

/** Échanger tous les doublons d'un coup. */
/** @param {any} state @param {Record<string, number>} [prices] */
function exchangeDuplicates(state, prices) {
    let qty = 0,
        coins = 0;
    for (const [id, n] of Object.entries(state.prog.inv)) {
        if (n > 1 && ITEM_BY_ID[id]) {
            const out = exchange(state, id, n - 1, prices);
            qty += out.qty;
            coins += out.coins;
        }
    }
    if (!qty) throw new BoxError("api.noDuplicates", 409);
    return { qty, coins };
}

// ---------- Missions ----------

function bumpMission(prog, id, n = 1) {
    prog.mis.done[id] = (prog.mis.done[id] || 0) + n;
}

/** Les missions du jour, pour l'affichage. */
function missionsInfo(prog, now = Date.now()) {
    refresh(prog, now);
    const list = MISSIONS.map((m) => ({
        ...m,
        progress: Math.min(m.goal, prog.mis.done[m.id] || 0),
        claimed: prog.mis.claimed.includes(m.id),
    }));
    return {
        list,
        bonus: {
            ...MISSION_BONUS,
            ready: list.every((m) => m.claimed) && !prog.mis.bonus,
            claimed: prog.mis.bonus,
        },
        resetsAt: nextDayAt(now),
    };
}

function claimMission(state, id, now = Date.now()) {
    const prog = refresh(state.prog, now);
    if (id === "bonus") {
        const all = MISSIONS.every((m) => prog.mis.claimed.includes(m.id));
        if (!all || prog.mis.bonus)
            throw new BoxError("api.missionNotDone", 409);
        prog.mis.bonus = true;
        return addReward(state, MISSION_BONUS);
    }
    const m = MISSIONS.find((x) => x.id === id);
    if (!m) throw new BoxError("api.unknownAction");
    if (prog.mis.claimed.includes(id) || (prog.mis.done[id] || 0) < m.goal)
        throw new BoxError("api.missionNotDone", 409);
    prog.mis.claimed.push(id);
    return addReward(state, { coins: m.coins });
}

// ---------- Séries ----------

const seriesComplete = (prog, seriesId) =>
    SERIES_BY_ID[seriesId].items.every((it) => (prog.inv[it.id] || 0) > 0);

/** Les séries, pour l'affichage : combien d'objets trouvés, et si la récompense attend. */
function seriesInfo(prog) {
    return SERIES.map((s) => {
        const found = s.items.filter((it) => (prog.inv[it.id] || 0) > 0).length;
        return {
            id: s.id,
            found,
            total: s.items.length,
            claimed: prog.series.includes(s.id),
            ready: found === s.items.length && !prog.series.includes(s.id),
        };
    });
}

function claimSeries(state, seriesId) {
    if (!SERIES_BY_ID[seriesId]) throw new BoxError("api.unknownAction");
    if (
        state.prog.series.includes(seriesId) ||
        !seriesComplete(state.prog, seriesId)
    )
        throw new BoxError("api.seriesNotComplete", 409);
    state.prog.series.push(seriesId);
    return addReward(state, seriesReward(seriesId));
}

// ---------- Résumé ----------

/** Nombre d'objets différents trouvés, nombre d'exemplaires et nombre de doublons. */
/** @param {Record<string, number>} [inv] @param {Record<string, number>} [prices] */
function collectionTotals(inv = {}, prices) {
    let found = 0,
        copies = 0,
        duplicates = 0,
        dupValue = 0;
    for (const [id, n] of Object.entries(inv)) {
        const it = ITEM_BY_ID[id];
        if (!it || !(n > 0)) continue;
        found += 1;
        copies += n;
        duplicates += n - 1;
        dupValue += (n - 1) * (prices?.[id] ?? it.value);
    }
    return { found, total: ITEMS.length, copies, duplicates, dupValue };
}

/** Ce qui demande l'attention du joueur : de quoi poser une pastille sur un onglet. */
function attention(prog, now = Date.now()) {
    refresh(prog, now);
    const mis = missionsInfo(prog, now);
    return {
        free: prog.free.stock > 0,
        daily: prog.cal.day !== dayKey(now),
        missions:
            mis.list.some((m) => m.progress >= m.goal && !m.claimed) ||
            mis.bonus.ready,
        series: seriesInfo(prog).some((s) => s.ready),
    };
}

const api = {
    VERSION,
    BOXES,
    BOX_BY_ID,
    BOXES_OF,
    SERIES,
    SERIES_BY_ID,
    ITEMS,
    ITEM_BY_ID,
    BY_RARITY,
    RARITIES,
    RARITY_FLOOR,
    ODDS_BASIS,
    RETURN_RATE,
    FREE,
    CALENDAR,
    MISSIONS,
    MISSION_BONUS,
    SERIES_REWARD,
    LEVEL_STEP,
    LEVEL_BOXES,
    START,
    PILE_MAX,
    BoxError,
    rarityRank,
    rarityOfValue,
    tierOf,
    itemChance,
    boxValue,
    winChance,
    rarityChance,
    seriesValue,
    seriesReward,
    drawItem,
    cryptoRandInt,
    dayKey,
    nextDayAt,
    create,
    isCurrent,
    load,
    refresh,
    freeInfo,
    levelInfo,
    levelBox,
    claimFree,
    claimDaily,
    calendarInfo,
    buy,
    open,
    exchange,
    exchangeDuplicates,
    missionsInfo,
    claimMission,
    bumpMission,
    seriesComplete,
    seriesInfo,
    claimSeries,
    collectionTotals,
    attention,
};
export default api;
