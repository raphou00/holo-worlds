// Les règles de l'album de saison : les objets à trouver, les paliers, le joker payé en doublons.
//
// Fonctions pures, comme boxes.js et cascade.js : l'heure (`now`) et le hasard (`rand(n)`) sont injectés. L'état vit
// dans `prog.season` : { id, found: [objets], claimed: [paliers] }. Une nouvelle saison le remplace.
import B from "./boxes.js";
import C from "./cascade.js";
import { BOXES, DAYS, EPOCH, JOKER, MIX, TIERS } from "./content/season.js";

const DAY = 24 * 60 * 60 * 1000;
const SPAN = DAYS * DAY;

/** Le numéro de la saison en cours (1 pour la première), et l'instant où elle finit. */
const idAt = (now = Date.now()) =>
    Math.max(1, Math.floor((now - EPOCH) / SPAN) + 1);
const endsAt = (id) => EPOCH + id * SPAN;

/* Les objets d'une saison : tirés une fois pour toutes à partir de son numéro (même liste pour tout le monde, sans
   serveur), parmi ceux des boîtes BOXES, tant par rareté. Triés du moins rare au plus rare. */
/** @type {Map<number, string[]>} */
const cache = new Map();
function featured(id) {
    if (cache.has(id)) return cache.get(id);
    const rand = C.seeded(`saison-${id}`);
    const pool = new Set(
        BOXES.flatMap((b) => B.BOX_BY_ID[b].pool.map((p) => p.item))
    );
    const out = [];
    for (const [rarity, n] of Object.entries(MIX)) {
        const of = B.ITEMS.filter(
            (it) => it.rarity === rarity && pool.has(it.id)
        ).map((it) => it.id);
        for (let k = 0; k < n && of.length; k++)
            out.push(of.splice(rand(of.length), 1)[0]);
    }
    cache.set(id, out);
    return out;
}

/** L'état de la saison en cours ; une saison finie laisse la place à la nouvelle, vide. */
function meta(prog, now = Date.now()) {
    const id = idAt(now);
    if (!prog.season || prog.season.id !== id)
        prog.season = { id, found: [], claimed: [] };
    return prog.season;
}

/** Un objet vient d'être obtenu (boîte ouverte, prix de Cascade) : s'il est dans l'album, il est trouvé. Renvoie
    vrai si c'est une nouvelle trouvaille. */
function note(prog, itemId, now = Date.now()) {
    const s = meta(prog, now);
    if (!featured(s.id).includes(itemId) || s.found.includes(itemId))
        return false;
    s.found.push(itemId);
    return true;
}

/** Les doublons du joueur, du moins cher au plus cher : [objet, exemplaires en trop]. */
const dupes = (prog) =>
    Object.entries(prog.inv)
        .filter(([id, n]) => n > 1 && B.ITEM_BY_ID[id])
        .map(([id, n]) => [id, n - 1])
        .sort((a, b) => B.ITEM_BY_ID[a[0]].value - B.ITEM_BY_ID[b[0]].value);

/** Pour l'affichage : les objets et s'ils sont trouvés, les paliers, le joker. */
function info(prog, now = Date.now()) {
    const s = meta(prog, now);
    const items = featured(s.id).map((id) => ({
        id,
        found: s.found.includes(id),
    }));
    const found = items.filter((x) => x.found).length;
    const spare = dupes(prog).reduce((sum, [, n]) => sum + n, 0);
    const tiers = TIERS.map((t) => ({
        ...t,
        claimed: s.claimed.includes(t.at),
        ready: found >= t.at && !s.claimed.includes(t.at),
    }));
    return {
        id: s.id,
        endsAt: endsAt(s.id),
        items,
        found,
        total: items.length,
        tiers,
        /** Une récompense attend : de quoi poser une pastille. */
        ready: tiers.some((t) => t.ready),
        joker: {
            need: JOKER.dupes,
            have: spare,
            ready: spare >= JOKER.dupes && found < items.length,
        },
    };
}

/** Réclamer la boîte d'un palier atteint. */
function claim(state, at, now = Date.now()) {
    const s = meta(state.prog, now);
    const tier = TIERS.find((t) => t.at === at);
    if (!tier) throw new B.BoxError("api.unknownAction");
    if (s.claimed.includes(at) || s.found.length < at)
        throw new B.BoxError("api.seasonNotReady", 409);
    s.claimed.push(at);
    state.prog.pile.unshift(tier.box);
    return { at, coins: 0, boxes: [tier.box] };
}

/** Le joker : JOKER.dupes doublons (les moins chers d'abord) contre un objet manquant de l'album, tiré au hasard.
    L'objet n'entre pas dans la collection : seule sa case de l'album se remplit. */
function joker(state, rand, now = Date.now()) {
    const s = meta(state.prog, now);
    const missing = featured(s.id).filter((id) => !s.found.includes(id));
    if (!missing.length) throw new B.BoxError("api.seasonNotReady", 409);
    const list = dupes(state.prog);
    if (list.reduce((sum, [, n]) => sum + n, 0) < JOKER.dupes)
        throw new B.BoxError("api.seasonNoDupes", 409);
    let left = JOKER.dupes;
    for (const [id, n] of list) {
        const take = Math.min(n, left);
        state.prog.inv[id] -= take;
        left -= take;
        if (!left) break;
    }
    const item = missing[rand(missing.length)];
    s.found.push(item);
    return { item, spent: JOKER.dupes };
}

const api = {
    EPOCH,
    DAYS,
    BOXES,
    MIX,
    TIERS,
    JOKER,
    idAt,
    endsAt,
    featured,
    meta,
    note,
    info,
    claim,
    joker,
};
export default api;
