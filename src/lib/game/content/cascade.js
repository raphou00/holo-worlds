// Le contenu de Cascade, le jeu du plateau (règles : src/lib/game/cascade.js).
//
// Tous les réglages sont ici, pour les ajuster sans toucher aux règles.
//
// Le jeu (4 décembre 2026) : chaque niveau a un objectif d'XP à atteindre en un nombre limité de coups. On échange
// deux cases voisines pour réunir 4 fruits identiques ou plus ; un groupe rapporte de l'XP, les gros groupes laissent
// un bonus (panier, fruit du dragon, pomme dorée) qu'on déclenche en fusionnant juste à côté. Les cases où un fruit
// disparaît s'allument ; la pomme dorée lance le mode bonus, où chaque case allumée paie de l'XP. Pas de pièces, pas
// d'objets, pas de vies, pas d'attente : un niveau raté se rejoue aussitôt.
//
// Mesuré avec scripts/cascade/mesure.mjs (voir les chiffres dans docs/HOLOWORLDS.md) : après tout changement ici,
// remesurer.

/** Le plateau : 7 colonnes, 6 lignes. */
export const WIDTH = 7;
export const HEIGHT = 6;
/** Un groupe fusionne à partir de 4 fruits identiques qui se touchent par un côté. */
export const MIN_GROUP = 4;
/** Les sortes de fruits en jeu, les premières de SYMBOLS. */
export const TYPES = 6;

/** Les fruits du plateau, dans l'ordre des sortes : six objets de la série « Fruits » de la collection
    (art/kids/<image>.webp), choisis pour ne pas se confondre sur une petite case (ni deux rouges ronds, ni deux
    jaunes). `tint` : la couleur du fruit, pour les éclats qui volent vers la barre d'XP. */
export const SYMBOLS = [
    { image: "strawberry", tint: "#ff4d5e" },
    { image: "banana", tint: "#ffd93b" },
    { image: "orange", tint: "#ff9a2e" },
    { image: "grapes", tint: "#a05be0" },
    { image: "watermelon", tint: "#4fc66a" },
    { image: "coconut", tint: "#b98a5e" },
];

/* Les mondes (1er décembre 2026) : tous les `size` niveaux, le plateau change d'objets. Il y a un monde par série de
   la collection (art/kids, `id` = la série, pour son nom : content.series.<id>), les 20. Dix niveaux par monde depuis
   le 4 décembre 2026 (vingt avant) : le fond de carte dessiné d'un monde (art/worlds/map-<monde>.webp) a la place
   pour dix boutons sur son chemin ; avec vingt, la carte devait l'afficher deux fois de suite.
   - `symbols` : six objets de la série, choisis comme les fruits pour ne pas se confondre sur une petite case (couleur
     ET silhouette), parmi les moins rares.
   - `specials` : les trois objets les plus rares de la série deviennent les trois bonus du monde, dans l'ordre de
     rareté : le moins rare joue le rôle du panier (groupe de 5), le suivant celui du fruit du dragon (6), le plus rare
     celui de la pomme dorée (7). Idée de Raphaël : c'est ce qui avait été fait pour les fruits, où la corbeille, le
     fruit du dragon et la pomme dorée sont les trois plus rares de la série. Les fruits ont leurs versions
     holographiques dessinées (art/cascade/special-*.webp) ; les autres mondes prennent l'image de la collection, et
     l'écran pose dessus le même reflet holographique.
   Après le dernier monde, on repart du premier : les niveaux sont sans fin. Les règles ne regardent que la sorte (0 à
   TYPES - 1) et le rôle du bonus : changer de monde ne change pas la difficulté. */
const sym = (image, tint) => ({ image, tint });
export const WORLDS = {
    size: 10,
    list: [
        {
            id: "fruits",
            symbols: SYMBOLS,
            specials: {
                basket: "cascade/special-basket.webp",
                dragon: "cascade/special-dragon.webp",
                gold: "cascade/special-gold.webp",
            },
        },
        {
            id: "sweets",
            symbols: [
                sym("gummybear", "#e8332b"),
                sym("cottoncandy", "#7cc8ff"),
                sym("chocobar", "#7d4bd1"),
                sym("donut", "#ff7ab8"),
                sym("icecream", "#f2b36b"),
                sym("macaron", "#f7d36b"),
            ],
            specials: {
                basket: "kids/birthdaycake.webp",
                dragon: "kids/gingerhouse.webp",
                gold: "kids/rainbowlolly.webp",
            },
        },
        {
            id: "ocean",
            symbols: [
                sym("crab", "#ef4b3c"),
                sym("seahorse", "#ffc93b"),
                sym("seaturtle", "#4fc66a"),
                sym("octopus", "#a05be0"),
                sym("dolphin", "#3f8ee8"),
                sym("jellyfish", "#ff8fc8"),
            ],
            specials: {
                basket: "kids/submarine.webp",
                dragon: "kids/narwhal.webp",
                gold: "kids/giantpearl.webp",
            },
        },
        {
            id: "space",
            symbols: [
                sym("star", "#ffd93b"),
                sym("rocket", "#ef4b3c"),
                sym("alien", "#a05be0"),
                sym("satellite", "#4fc66a"),
                sym("planet", "#ff9a2e"),
                sym("spacehelmet", "#e8e8f0"),
            ],
            specials: {
                basket: "kids/rover.webp",
                dragon: "kids/spacestation.webp",
                gold: "kids/shootingstar.webp",
            },
        },
        {
            id: "toys",
            symbols: [
                sym("rubberduck", "#ffd93b"),
                sym("buildingbricks", "#e8332b"),
                sym("robot", "#3f8ee8"),
                sym("rockinghorse", "#f2e6d0"),
                sym("puzzlecube", "#4fc66a"),
                sym("spinningtop", "#ff9a2e"),
            ],
            specials: {
                basket: "kids/dollhouse.webp",
                dragon: "kids/musicbox.webp",
                gold: "kids/goldenrobot.webp",
            },
        },
        {
            id: "animals",
            symbols: [
                sym("chick", "#ffd93b"),
                sym("bunny", "#f2e6d0"),
                sym("kitten", "#9aa3ad"),
                sym("fox", "#ff7a2e"),
                sym("panda", "#3a3a3a"),
                sym("hedgehog", "#9b6a43"),
            ],
            specials: {
                basket: "kids/lioncub.webp",
                dragon: "kids/whitetiger.webp",
                gold: "kids/unicorn.webp",
            },
        },
        {
            id: "snacks",
            symbols: [
                sym("cookie", "#b5733e"),
                sym("popcorn", "#e8332b"),
                sym("juicebox", "#ff9a2e"),
                sym("pizza", "#ffc93b"),
                sym("milkshake", "#ff8fc8"),
                sym("sandwich", "#8bc34a"),
            ],
            specials: {
                basket: "kids/lunchbox.webp",
                dragon: "kids/picnicbasket.webp",
                gold: "kids/honeypot.webp",
            },
        },
        {
            id: "garden",
            symbols: [
                sym("ladybug", "#e8332b"),
                sym("sunflower", "#ffd93b"),
                sym("birdhouse", "#b5733e"),
                sym("snail", "#e9b872"),
                sym("butterfly", "#3f8ee8"),
                sym("flowerpot", "#ff7a4d"),
            ],
            specials: {
                basket: "kids/gnome.webp",
                dragon: "kids/rainbowflower.webp",
                gold: "kids/goldenrose.webp",
            },
        },
        {
            id: "beach",
            symbols: [
                sym("seashell", "#ff9ec4"),
                sym("sandbucket", "#e8332b"),
                sym("flipflops", "#3f8ee8"),
                sym("sunhat", "#f2d08a"),
                sym("sandcastle", "#4fc66a"),
                sym("surfboard", "#ff9a2e"),
            ],
            specials: {
                basket: "kids/snorkel.webp",
                dragon: "kids/treasurechest.webp",
                gold: "kids/goldenshell.webp",
            },
        },
        {
            id: "winter",
            symbols: [
                sym("mittens", "#e8332b"),
                sym("beanie", "#ffc93b"),
                sym("snowman", "#e8f4ff"),
                sym("sled", "#4fc66a"),
                sym("earmuffs", "#ff8fc8"),
                sym("snowglobe", "#7cc8ff"),
            ],
            specials: {
                basket: "kids/skis.webp",
                dragon: "kids/christmastree.webp",
                gold: "kids/crystalflake.webp",
            },
        },
        {
            id: "school",
            symbols: [
                sym("pencil", "#ffd93b"),
                sym("eraser", "#ffb3c7"),
                sym("sharpener", "#e8332b"),
                sym("gluestick", "#4fc66a"),
                sym("notebook", "#3f8ee8"),
                sym("pencilcase", "#ff9a2e"),
            ],
            specials: {
                basket: "kids/microscope.webp",
                dragon: "kids/telescope.webp",
                gold: "kids/goldenpencil.webp",
            },
        },
        {
            id: "music",
            symbols: [
                sym("maracas", "#ff7a2e"),
                sym("recorder", "#f2e6d0"),
                sym("triangle", "#9aa3ad"),
                sym("xylophone", "#a05be0"),
                sym("drum", "#e8332b"),
                sym("trumpet", "#ffc93b"),
            ],
            specials: {
                basket: "kids/guitar.webp",
                dragon: "kids/harp.webp",
                gold: "kids/goldmic.webp",
            },
        },
        {
            id: "sport",
            symbols: [
                sym("football", "#3a3a3a"),
                sym("basketball", "#ff7a2e"),
                sym("tennisball", "#d4e94a"),
                sym("frisbee", "#3f8ee8"),
                sym("skateboard", "#a05be0"),
                sym("kickscooter", "#e8332b"),
            ],
            specials: {
                basket: "kids/trophy.webp",
                dragon: "kids/medal.webp",
                gold: "kids/goldenball.webp",
            },
        },
        {
            id: "plush",
            symbols: [
                sym("teddybear", "#9b6a43"),
                sym("plushbunny", "#f2e6d0"),
                sym("plushcat", "#ff9a2e"),
                sym("plushpanda", "#3a3a3a"),
                sym("plushelephant", "#7cc8ff"),
                sym("plushdino", "#a05be0"),
            ],
            specials: {
                basket: "kids/plushunicorn.webp",
                dragon: "kids/plushdragon.webp",
                gold: "kids/goldenteddy.webp",
            },
        },
        {
            id: "dinos",
            symbols: [
                sym("dinoegg", "#f2e6d0"),
                sym("dinobone", "#4fc66a"),
                sym("stegosaurus", "#ff9a2e"),
                sym("triceratops", "#3f8ee8"),
                sym("brachiosaurus", "#ffd93b"),
                sym("pterodactyl", "#a05be0"),
            ],
            specials: {
                basket: "kids/babydino.webp",
                dragon: "kids/volcano.webp",
                gold: "kids/goldendinoegg.webp",
            },
        },
        {
            id: "vehicles",
            symbols: [
                sym("toycar", "#e8332b"),
                sym("schoolbus", "#ffd93b"),
                sym("helicopter", "#3f8ee8"),
                sym("sailboat", "#f2e6d0"),
                sym("hotairballoon", "#a05be0"),
                sym("racecar", "#ff9a2e"),
            ],
            specials: {
                basket: "kids/campervan.webp",
                dragon: "kids/icecreamtruck.webp",
                gold: "kids/goldencar.webp",
            },
        },
        {
            id: "kitchen",
            symbols: [
                sym("apron", "#ff8fc8"),
                sym("chefhat", "#f2f2f2"),
                sym("teapot", "#7cc8ff"),
                sym("waffle", "#ffc93b"),
                sym("standmixer", "#4fc6b0"),
                sym("rollingpin", "#b5733e"),
            ],
            specials: {
                basket: "kids/toaster.webp",
                dragon: "kids/toykitchen.webp",
                gold: "kids/goldenteapot.webp",
            },
        },
        {
            id: "crafts",
            symbols: [
                sym("paintbrush", "#3f8ee8"),
                sym("palette", "#f2d08a"),
                sym("waxcrayons", "#e8332b"),
                sym("modelingclay", "#ffd93b"),
                sym("safetyscissors", "#ff9a2e"),
                sym("origami", "#ff8fc8"),
            ],
            specials: {
                basket: "kids/yarn.webp",
                dragon: "kids/vase.webp",
                gold: "kids/goldenpalette.webp",
            },
        },
        {
            id: "magic",
            symbols: [
                sym("wand", "#ff8fc8"),
                sym("potion", "#a05be0"),
                sym("storybook", "#e8332b"),
                sym("crystalslipper", "#3f8ee8"),
                sym("tiara", "#ffc93b"),
                sym("fairywings", "#bfe3ff"),
            ],
            specials: {
                basket: "kids/pumpkincarriage.webp",
                dragon: "kids/castle.webp",
                gold: "kids/rainbowcloud.webp",
            },
        },
        {
            id: "treasure",
            symbols: [
                sym("ruby", "#e8332b"),
                sym("sapphire", "#3f8ee8"),
                sym("topaz", "#ffd93b"),
                sym("amethyst", "#a05be0"),
                sym("emerald", "#4fc66a"),
                sym("compass", "#b5733e"),
            ],
            specials: {
                basket: "kids/bigdiamond.webp",
                dragon: "kids/rainbowgem.webp",
                gold: "kids/holocrystal.webp",
            },
        },
    ],
};
/** Le monde du niveau n : son rang (0 pour le premier, sans fin), ses objets, et ses niveaux (premier, dernier). */
export function worldOf(n) {
    const num = Math.max(1, Math.floor(n) || 1);
    const index = Math.floor((num - 1) / WORLDS.size);
    const w = WORLDS.list[index % WORLDS.list.length];
    return {
        index,
        id: w.id,
        symbols: w.symbols,
        specials: w.specials,
        first: index * WORLDS.size + 1,
        last: (index + 1) * WORLDS.size,
    };
}

/* Les bonus : trois fruits spéciaux, eux aussi tirés de la collection. Ils ne font partie d'aucun groupe ; on les
   déclenche en fusionnant un groupe juste à côté d'eux (par un côté).
   - Le panier (`basket`) : il fait exploser les 8 cases qui l'entourent.
   - Le fruit du dragon (`dragon`) : il fait disparaître tous les fruits de la sorte qu'on vient de fusionner.
   - La pomme dorée (`gold`) : elle lance le mode bonus, chaque case allumée paie de l'XP (BONUS).
   Une explosion qui touche un autre bonus le déclenche à son tour.
   `make` : la taille du groupe qui laisse ce bonus, à la place de la case déplacée (le plus gros que la taille
   permet). `drop` : la chance, par case qui tombe, qu'il arrive tout seul, en millièmes. La pomme dorée tombe plus
   souvent que les autres : c'est elle qui paie les cases allumées, il en faut une ou deux par partie. */
export const SPECIALS = {
    basket: { image: "fruitbasket", make: 5, drop: 8 },
    dragon: { image: "dragonfruit", make: 6, drop: 4 },
    gold: { image: "goldenapple", make: 7, drop: 12 },
};
/** Le mode bonus : l'XP que paie une case allumée, selon son niveau (1, 2, 3). Toutes les cases allumées paient. */
export const BONUS = { xp: [0, 8, 20, 45] };
/** L'XP des fusions. Chaque fruit qui disparaît vaut `cell` ; un groupe plus gros que le minimum vaut en plus `extra` par
    fruit au-delà (c'est ce qu'on prépare) ; une réaction en chaîne multiplie par `chain` (1re vague, 2e, 3e et
    suivantes : la chance d'une chaîne paie, mais moins qu'un gros groupe voulu). */
export const POINTS = { cell: 10, extra: 25, chain: [1, 1.5, 2] };
/** Un coup offert pour une chaîne de 4 vagues ou plus, ou un groupe de 8 fruits ou plus. */
export const EXTRA_TURN = { chain: 4, group: 8 };

/** Une case où un fruit disparaît s'allume ; chaque fois de plus l'allume davantage, jusqu'au niveau 3. */
export const MAX_LEVEL = 3;

/* Les niveaux : `level(n)` calcule le niveau n, sans fin. `moves` coups pour remplir l'objectif ; des cages (un fruit
   en cage ne se déplace pas : fusionner à côté de lui, ou avec lui, ouvre la cage) et des caisses en bois (ni
   déplaçables ni fusionnables : une fusion à côté les casse). Les deux premiers niveaux n'ont aucun obstacle.
   `crate` : la chance qu'une caisse tombe ensuite, par case.
   `first` → `last` : l'XP de référence du niveau, qui monte entre le niveau 1 et le niveau `span`, puis ne bouge
   plus ; un niveau sur cinq demande `hard` fois plus. C'est l'objectif des niveaux « xp », et la base des étoiles de
   tous les niveaux. */
export const LEVELS = {
    moves: 15,
    first: 1600,
    last: 3200,
    span: 60,
    hard: 1.12,
    hardEvery: 5,
    crate: 0.012,
};
/* Les objectifs. Chaque niveau en a un, pris à tour de rôle dans `cycle` à partir du niveau 3 (les deux premiers
   demandent de l'XP, pour apprendre) :
   - xp     : gagner tant d'XP ;
   - fruit  : fusionner tant de fruits d'une sorte donnée (de `first` au niveau 1 à `last` au niveau `span`) ;
   - crates : casser tant de caisses (le plateau en porte autant au départ, d'autres tombent) ;
   - cages  : ouvrir tant de cages (le plateau en porte autant au départ).
   Changer d'objectif change la façon de jouer : viser une sorte, aller chercher les coins, ou préparer la pomme
   dorée. */
export const GOALS = {
    cycle: ["fruit", "crates", "xp", "cages", "fruit", "xp"],
    /* Réglé le 1er décembre 2026 d'après les robots : récolter un fruit devenait trop dur passé le niveau 40 (22
       fruits : 40 % pour le robot attentif), casser des caisses trop facile (un robot au hasard y arrivait 8 fois
       sur 10). */
    fruit: { first: 15, last: 18 },
    crates: { first: 8, last: 13 },
    cages: { first: 6, last: 10 },
};
/* Les étoiles : un niveau réussi en vaut une ; la deuxième et la troisième se gagnent à l'XP, comptée en fin de
   niveau. Chaque coup restant ajoute `perMove` XP : finir vite paie. Les seuils sont des parts de l'XP de référence
   du niveau, selon son objectif (un niveau « xp » s'arrête dès l'objectif atteint, ses seuils sont donc au-dessus de
   1 ; les autres laissent jouer plus longtemps). */
export const STARS = {
    perMove: 80,
    xp: [1.25, 1.5],
    fruit: [1, 1.3],
    crates: [0.8, 1.1],
    cages: [0.8, 1.1],
};
const round50 = (x) => Math.round(x / 50) * 50;
export function level(n) {
    const num = Math.max(1, Math.floor(n) || 1);
    const t = Math.min(1, (num - 1) / (LEVELS.span - 1));
    const hard = num % LEVELS.hardEvery === 0;
    const boost = hard ? LEVELS.hard : 1;
    const xp = round50(
        (LEVELS.first + (LEVELS.last - LEVELS.first) * t) * boost
    );
    const kind = num <= 2 ? "xp" : GOALS.cycle[(num - 3) % GOALS.cycle.length];
    const span = GOALS[kind];
    const need =
        kind === "xp"
            ? xp
            : Math.round((span.first + (span.last - span.first) * t) * boost);
    const cages = num <= 2 ? 0 : Math.min(8, 2 + Math.floor(num / 4));
    const crates = num <= 2 ? 0 : Math.min(5, 1 + Math.floor(num / 6));
    return {
        n: num,
        /** Le monde (son rang) : les objets du plateau. */
        world: worldOf(num).index,
        hard,
        moves: LEVELS.moves,
        /** L'objectif : sa sorte, la quantité à atteindre, et pour « fruit » la sorte de fruit à récolter. */
        goal: { kind, type: kind === "fruit" ? (num * 5 + 2) % TYPES : null },
        target: need,
        /** L'XP qui donne la deuxième et la troisième étoile. */
        stars: STARS[kind].map((k) => round50(xp * k)),
        cages: kind === "cages" ? need : cages,
        crates: kind === "crates" ? need : crates,
        crate: num <= 2 ? 0 : LEVELS.crate,
    };
}
/** Un niveau réussi pour la première fois : une ampoule de plus (jusqu'à `bulbsMax`). */
export const WIN = { bulbsMax: 9 };
/* Le défi du jour (1er décembre 2026) : le même plateau pour tout le monde ce jour-là (la graine est la date), un
   seul essai, `moves` coups pour faire le plus d'XP possible. Pas d'objectif qui arrête la partie : seul le score
   compte. Les obstacles sont ceux du niveau `like` ; les objets, ceux d'un monde qui change chaque jour. `medals` :
   l'XP du bronze, de l'argent et de l'or, en parts de l'XP de référence du niveau `like`. */
export const DAILY = { moves: 15, like: 12, medals: [1, 1.4, 1.8] };
/** Les indices : chacun coûte une ampoule. On commence avec `start`. */
export const BULBS = { start: 3 };
