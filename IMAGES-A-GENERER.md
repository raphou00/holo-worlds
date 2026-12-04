# Images à générer pour Holo Worlds

**Fait le 4 décembre 2026** (workflow_qwen_fast.json, 3 variantes, la
variante 1 gardée partout) : les 40 fonds des 20 mondes (`art/worlds/`,
`content/worlds-art.json`) et les 20 icônes des mondes en médaillon doré
(`art/future/badge-<monde>.webp`, `content/world-icons-art.json`). Six cartes
ont été refaites avant le choix (jardin, peluches, véhicules, cuisine, sport,
école) ; celle du goûter a un prompt changé pour montrer tous les goûters de
la série au lieu d'une colline de crêpes.

**Le logo « HOLO WORLDS » est fait** (4 décembre 2026, `art/ui/logo.webp`) :
un premier logo tout doré est sorti de ComfyUI, puis remplacé par celui
généré avec Gemini (`gemini-3-pro-image`), l'ancien logo Holo Fruits et
l'icône en modèles, « HOLO » holographique, « WORLDS » doré, une planète à
la place du O ; détouré, trous des lettres compris. L'écran de lancement
natif est refait avec lui (`scripts/art/finish_holo.py lancement`).

**Reste** : l'image Google Play (`finish_holo.py play`) demande le rendu
`art-review/final/feature.webp`, effacé depuis : refaire l'entrée `feature`
de `content/holo-art.json`, puis lancer `play`. L'icône de l'app (des
fruits) peut rester, ou montrer plusieurs mondes : à toi de voir.

Le reste : tout ce qui était demandé ici a été généré le
30 novembre 2026 et branché : prompts dans `content/holo-art.json`, finitions
dans `scripts/art/finish_holo.py`.

- **Plateau** : les trois bonus holographiques, la cage, la caisse, l'ampoule,
  l'étoile d'XP (`art/cascade/`), le feuillage du cadre
  (`art/ui/board-deco.webp`, posé d'un bloc aux proportions du plateau).
  Retouchés ensuite : le feuillage réduit à 45 % pour rester sur les planches,
  la caisse et la cage recadrées pour remplir toute leur case.
- **Objectifs et étoiles** : `star-on`, `star-off`, `goal-crate`, `goal-cage`,
  `help-stars` (`art/cascade/`).
- **Habillage** : le décor de l'accueil (`art/ui/bg-lobby.webp`), l'icône
  (`art/brand/`, `assets/`), l'image Google Play
  (`store/feature-graphic.png`).

Le cadre en bois complet était en option : l'actuel est gardé.

L'icône est aussi dans `android/`, `ios/` et `public/`
(`scripts/art/finish_holo.py natif`).

## Ce qu'il n'y a pas à générer

Les six fruits du plateau (fraise, banane, orange, raisin, pastèque, noix de
coco) sont des images de la collection (`art/kids/`).
