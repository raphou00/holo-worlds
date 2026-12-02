// Le contenu de l'album de saison (règles : src/lib/game/season.js).
//
// La collection ne finit jamais vraiment et ne change jamais : il manquait un but à quelques semaines. Chaque saison
// met en avant `size` objets à trouver PENDANT la saison (ceux qu'on possède déjà ne comptent pas : il faut les
// retrouver), avec une boîte à chaque palier. À la fin, l'album repart de zéro avec d'autres objets.
//
// Le tirage des boîtes ne change pas d'un cheveu (règle du tirage honnête, boxes.js) : l'album regarde seulement ce
// qui sort. Les objets viennent des boîtes `boxes`, celles qu'on ouvre le plus : un album avec un légendaire de la
// boîte Holo serait hors de portée en six semaines.

/** Le début de la saison 1 (minuit UTC) et la durée d'une saison. */
export const EPOCH = Date.UTC(2026, 10, 30);
export const DAYS = 42;

/** Les boîtes d'où sortent les objets de l'album, et combien de chaque rareté (20 en tout). */
export const BOXES = ["wood", "toy", "candy", "gift"];
export const MIX = { c: 10, u: 6, r: 4 };

/** Les paliers : `at` objets trouvés, la boîte offerte. Le dernier est l'album complet. */
export const TIERS = [
    { at: 5, box: "gift" },
    { at: 10, box: "ocean" },
    { at: 15, box: "space" },
    { at: 20, box: "gold" },
];

/** Le joker : `dupes` doublons (les moins chers d'abord) contre un objet manquant de l'album. C'est l'usage des
    doublons : les échanger contre des pièces reste possible, mais ici ils avancent l'album. */
export const JOKER = { dupes: 8 };
