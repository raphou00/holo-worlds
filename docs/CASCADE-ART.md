# Cascade : refaire les images et habiller l'écran de jeu

**3 décembre 2026** : le plateau est passé aux fruits. Les huit sortes
`tile-*`, le joker, la glace, le cadenas et les cases `cell-ice` / `cell-lock`
ont été supprimés ; les fruits et les bonus viennent de `art/kids/`, la cage
et la caisse en bois sont dessinées en CSS en attendant leurs images
([TODO.md](TODO.md)). Ce qui suit est l'historique, gardé tel quel.

**Fait le 29 novembre 2026** (1 variante par image, workflow_qwen_hq.json) :
les 8 sortes, remplacées par les trésors du royaume (`tile-egg`,
`tile-diamond`, `tile-flame`, `tile-boot`, `tile-hat`, `tile-potion`,
`tile-butterfly`, `tile-shell`), la clé, le joker, la boîte, la pièce, le
cadenas, la glace, les nuages 1, 3 et 5, le cadre en bois, les cases et
`bg-play`. Le cadre, les cases et les nuages se détourent avec
`scripts/art/finish_board.py` (après `--pick`, qui garde le rayon de soleil
du coin) ; le cadre est découpé en neuf (`border-image`, `royaume.css`).
Les objets ont le style des collections, contour plus fin, sans reflet. Les
ornements du cadre sont à part (`board-deco`), au-dessus des cases ; `cell-lit`
est tirée de `cell`, `cell-ice` et `cell-lock` vont sous la glace et le cadenas.
Restent les idées 4 à 6. La suite est l'inventaire d'avant, gardé tel quel.

Notes d'origine : l'inventaire de ce qui existait et la liste de ce qu'on
voulait. Références visuelles regardées : un plateau de match-3 avec
objectifs en haut et un personnage, une machine à sous au plateau encadré de
bois et de trèfles. On prend les idées de genre (cadre en bois, mascotte,
objectifs), pas leurs personnages ni leur dessin.

## Ce que le jeu affiche aujourd'hui

### Les 8 sortes du plateau

`content/cascade-art.json`, groupe `tiles`, dans l'ordre de `SYMBOLS`
(`src/lib/game/content/cascade.js`). Images dans `art/cascade/<id>.webp`.

| #   | id            | Dessin            | Teinte            | État                            |
| --- | ------------- | ----------------- | ----------------- | ------------------------------- |
| 1   | `tile-leaf`   | feuille verte     | vert              | image                           |
| 2   | `tile-drop`   | goutte d'eau      | bleu clair        | image                           |
| 3   | `tile-carrot` | carotte           | orange            | image                           |
| 4   | `tile-heart`  | cœur              | rouge             | image                           |
| 5   | `tile-cloud`  | nuage             | blanc / bleu pâle | image                           |
| 6   | `tile-moon`   | croissant de lune | violet            | image                           |
| 7   | `tile-flower` | fleur à 5 pétales | rose              | image                           |
| 8   | `tile-acorn`  | gland             | brun              | **pas généré** (bille de repli) |

Règles à garder : aucune sorte jaune ni dorée (c'est la couleur des pièces et
de la clé) ; chaque sorte se reconnaît à sa couleur **et** à sa silhouette.

### Cases spéciales et prix

| id         | Rôle                                               | État                                      |
| ---------- | -------------------------------------------------- | ----------------------------------------- |
| `key`      | la clé qui révèle les prix                         | image                                     |
| `joker`    | compte pour toutes les sortes (étoile arc-en-ciel) | image                                     |
| `prizebox` | la boîte gagnée (plateau, bilan, bonus)            | image                                     |
| cadenas    | obstacle                                           | SVG (`Padlock` dans `Cascade.tsx`)        |
| glace      | obstacle                                           | CSS (`.cz-ice` dans `royaume.css`)        |
| pièce      | gain                                               | SVG (`Piece`) ; `coin.webp` plus utilisée |

### Décor

- En place : les nuages `cloud-1`, `cloud-3`, `cloud-5`
  (`content/cascade-decor.json`).
- En CSS : le cadre doré du plateau, les cases bleues, le ciel.
- Emplacements déjà branchés mais sans image (`src/components/app/uiArtSlots.ts`,
  prompts dans `content/ui-art.json`) : `ui/board-frame` (`--art-frame`),
  `ui/cell`, `ui/cell-lit`, `ui/cell-revealed`, `ui/bg-sky` (`--art-sky`).

### Plus utilisés

Les anciens jeux `gem-*` (8) et `kid-*` (9), `coin`, et les fonds de case
`card-*` (10) : à supprimer ou à recycler.

## Les idées

Les sortes forment déjà un thème **jardin / forêt** (feuille, carotte, fleur,
gland, goutte). Tout pousser dans ce sens.

1. **Le cadre du plateau en bois** : bois clair verni, trèfles et petites
   feuilles aux coins, une vigne qui court sur un côté, un champignon ou une
   coccinelle sur le rebord. Emplacement `ui/board-frame` (`--art-frame`).
   Probablement découpé en 9 morceaux (`border-image`) pour s'étirer sans
   déformer les coins.
2. **Les cases** : bois plus sombre ou terre, pour que les symboles ressortent ;
   une version dorée pour les cases allumées. Emplacements `ui/cell`,
   `ui/cell-lit`, `ui/cell-revealed`.
3. **Le fond d'écran** : une clairière de forêt lointaine, floue et peu
   contrastée (arbres sur les côtés, ciel au centre, herbe en bas), en
   portrait. Centre calme : c'est là que se pose le plateau. Emplacement
   `ui/bg-sky` (`--art-sky`).
4. **Une mascotte qui réagit** : un écureuil jardinier (tablier, petit chapeau
   de paille), qui va avec le gland. Personnage original. Expressions :

    | État         | Quand                                 |
    | ------------ | ------------------------------------- |
    | repos        | entre deux coups (balancement en CSS) |
    | content      | un groupe explose                     |
    | ébahi / ravi | chaîne de 3 ou plus, tour offert      |
    | surpris      | la clé tremble et s'active            |
    | déçu         | échange refusé                        |
    | pensif       | l'indice apparaît                     |
    | fête         | fin de partie avec record             |
    | triste       | partie bloquée                        |

    Pour garder le même personnage : une image de référence d'abord, puis
    chaque expression avec `scripts/art/workflow_qwen_edit.json` (le script
    envoie déjà des références, `{{REF1}}`).

5. **Des objectifs en partie** (« ramasse 18 feuilles et 12 carottes ») :
   surtout du travail de règles dans `src/lib/game/cascade.js` (objectifs tirés
   au début, compteurs, bonus quand c'est rempli). En images : un panneau en
   bois, les icônes des sortes existent déjà. Remplacerait ou compléterait la
   case « Clé » en haut.
6. **Petits extras** : une enseigne en bois « Cascade » au-dessus du plateau ;
   feuilles ou pétales qui tombent pendant une chaîne (3 ou 4 sprites) ; un
   panneau en bois pour les compteurs Tours / Gains.
7. **Style des sortes** : contour brun plutôt que bleu marine, pour aller avec
   le bois. Sur une case en bois, garder le liseré blanc des symboles (ou une
   case claire), sinon le gland et la carotte se perdent.

## À générer en premier : le jeu seul (sans la mascotte)

Le plateau, son cadre et le fond. Cocher au fur et à mesure.

### Les sortes du plateau (`content/cascade-art.json`, `art/cascade/`)

Décider pour chacune : garder, refaire dans le nouveau style, ou remplacer.

- [ ] `tile-leaf` : feuille verte
- [ ] `tile-drop` : goutte d'eau bleu clair
- [ ] `tile-carrot` : carotte orange
- [ ] `tile-heart` : cœur rouge
- [ ] `tile-cloud` : nuage blanc
- [ ] `tile-moon` : croissant de lune violet
- [ ] `tile-flower` : fleur rose
- [ ] `tile-acorn` : gland brun (jamais généré)

### Les cases spéciales (`content/cascade-art.json`, `art/cascade/`)

- [ ] `key` : la clé dorée
- [ ] `joker` : l'étoile arc-en-ciel
- [ ] `prizebox` : la boîte gagnée
- [ ] (option) cadenas en image, à la place du SVG
- [ ] (option) bloc de glace en image, à la place du CSS

### Le plateau (`content/ui-art.json`, `art/ui/`)

- [ ] `board-frame` : cadre en bois avec trèfles, feuilles, vigne
- [ ] `cell` : case vide (bois sombre ou terre)
- [ ] `cell-lit` : case allumée (dorée)
- [ ] `cell-revealed` : case dont le prix est révélé

### Le fond (`content/ui-art.json`, `art/ui/`)

- [ ] `bg-sky` : clairière de forêt floue, portrait, centre calme
- [ ] (option) nuages refaits dans le même style (`cloud-*`)

### Commandes

Les prompts sont écrits (29 novembre 2026) : `content/cascade-art.json` pour
les sortes et les cases spéciales, `content/ui-art.json` pour le cadre, les
cases et le fond (`bg-play`, nouveau, seulement sur l'écran de jeu). Toujours
nommer les entrées : sans elles, le script génère aussi tout ce qui n'a pas
d'image (`kid-bear`, `bg-sky`, `bg-lobby`, `podium`).

```bash
# Sortes et cases spéciales (environ 3 min par image en qualité haute)
python scripts/art/generate.py tile-leaf tile-drop tile-carrot tile-heart tile-cloud tile-moon tile-flower tile-acorn key joker prizebox \
    --content content/cascade-art.json --workflow scripts/art/workflow_qwen_hq.json --variants 1

# Cadre en bois, cases, fond de l'écran de jeu
python scripts/art/generate.py board-frame cell cell-lit cell-revealed bg-play \
    --content content/ui-art.json --workflow scripts/art/workflow_qwen_hq.json --variants 1

# Choisir dans la planche art-review/index.html, puis garder une variante :
python scripts/art/generate.py --content content/cascade-art.json --pick tile-leaf=2
python scripts/art/generate.py --content content/ui-art.json --pick board-frame=1
```

Les images choisies s'affichent toutes seules (`src/components/app/uiArtSlots.ts` :
`--art-frame`, `--art-cell`, `--art-cell-lit`, `--art-cell-revealed`,
`--art-play`). Après le cadre en bois, il faudra sans doute ajuster l'épaisseur
du bord du plateau (`.cz-board`, `border` et `padding` dans `royaume.css`)
pour que les cases ne mordent pas sur les trèfles.

ComfyUI doit tourner sur `http://127.0.0.1:8188` (sinon `--server`).
