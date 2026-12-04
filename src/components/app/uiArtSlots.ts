/* Les emplacements d'images du décor (Holo Worlds), partagés entre le
 * serveur, qui regarde lesquels ont un fichier dans art/ (src/lib/ui-art.ts),
 * et le navigateur, qui pose les variables --art-… (uiArt.ts). Pas de
 * « use client » ici : le layout serveur doit pouvoir lire cette liste.
 *
 * Chaque emplacement : la variable, puis les fichiers à essayer, sous art/
 * et sans extension (le premier présent gagne), puis le placement. Chaque
 * valeur remplace tout le fond de l'élément, d'où le placement après l'url ;
 * le cadre du plateau est découpé en neuf (border-image). Les nuages dessinés pour Cascade (art/cascade/,
 * content/cascade-decor.json) passent avant ceux de art/ui/. */
import { WORLDS } from "@/lib/game/content/cascade.js";

/* Les fonds des mondes (1er décembre 2026, content/worlds-art.json,
   IMAGES-MONDES.md) : --art-play-<monde> derrière le plateau pendant une
   partie de ce monde (Cascade.tsx pose --art-play-world), --art-map-<monde>
   derrière le chemin de ses niveaux sur la carte (Map.tsx). Le fond de jeu
   des fruits reprend la clairière d'avant tant qu'il n'a pas le sien. La
   carte montre l'image entière une seule fois, étirée sur sa boîte, qui a
   ses proportions (.map-path) : les boutons des niveaux y sont placés en
   pour cent de l'image (worldPaths.ts). */
const WORLD_SLOTS: [string, string[], string][] = WORLDS.list.flatMap(
    (w: { id: string }) => [
        [
            `--art-play-${w.id}`,
            [
                `worlds/play-${w.id}`,
                ...(w.id === "fruits" ? ["ui/bg-play"] : []),
            ],
            "center / cover no-repeat",
        ] as [string, string[], string],
        [
            `--art-map-${w.id}`,
            [`worlds/map-${w.id}`],
            "center / 100% 100% no-repeat",
        ] as [string, string[], string],
    ]
);

export const UI_ART_SLOTS: [
    variable: string,
    files: string[],
    layers: string,
][] = [
    ["--art-sky", ["ui/bg-sky"], "center top / cover no-repeat"],
    // Le décor du lobby (l'accueil seulement), à la place du ciel : tant qu'il
    // n'a pas le sien, c'est celui du jeu (la même clairière), pour que les
    // deux écrans se ressemblent.
    ["--art-lobby", ["ui/bg-lobby", "ui/bg-play"], "center / cover no-repeat"],
    // Le décor de Cascade (/play seulement), à la place du ciel (29.11).
    ["--art-play", ["ui/bg-play"], "center / cover no-repeat"],
    [
        "--art-cloud-1",
        ["cascade/cloud-1", "ui/cloud-1"],
        "center / contain no-repeat",
    ],
    [
        "--art-cloud-2",
        ["cascade/cloud-3", "ui/cloud-2"],
        "center / contain no-repeat",
    ],
    [
        "--art-cloud-3",
        ["cascade/cloud-5", "ui/cloud-3"],
        "center / contain no-repeat",
    ],
    // Lue par border-image-source (royaume.css) : l'url seule, sans placement.
    ["--art-frame", ["ui/board-frame"], ""],
    ["--art-deco", ["ui/board-deco"], ""],
    /* Les cases du plateau en bois (29.11, content/ui-art.json) : sans
       image, elles gardent leur dessin CSS (royaume.css). Les cartes
       générées de art/cascade/ (card-*) ne sont plus chargées depuis le
       27.11. Une seule image allumée pour les trois niveaux : les liserés
       dorés de .l1 à .l3 font la différence. */
    ["--art-cell", ["ui/cell"], "center / 100% 100% no-repeat"],
    ["--art-cell-lit", ["ui/cell-lit"], "center / 100% 100% no-repeat"],
    [
        "--art-cell-revealed",
        ["ui/cell-revealed"],
        "center / 100% 100% no-repeat",
    ],
    ...WORLD_SLOTS,
];
