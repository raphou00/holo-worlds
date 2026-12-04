# Images à générer pour Holo Worlds

**Nouveau (1er décembre 2026) : les fonds des 20 mondes**, un fond de jeu et
un fond de carte par monde, 40 images. Prompts et marche à suivre dans
[`IMAGES-MONDES.md`](IMAGES-MONDES.md) (`content/worlds-art.json`, sortie
`art/worlds/`). Le code les charge déjà dès qu'ils existent.

**Nouveau (4 décembre 2026) : les icônes des 20 mondes**, refaites dans un
seul style (anneau doré, un emblème par monde, lisible en petit). Prompts
dans `content/world-icons-art.json`, liste lisible à la fin de
[`IMAGES-MONDES.md`](IMAGES-MONDES.md). Elles remplacent les badges actuels
au même chemin (`art/future/badge-<monde>.webp`).

**Nouveau aussi : le logo « HOLO WORLDS »** (le jeu change de nom). Même
prompt qu'avant avec le nouveau mot, dans `content/ui-art.json` (entrée du
logo) : il sort dans `art/ui/logo.webp`. Ensuite, `scripts/art/finish_holo.py`
refait l'écran de lancement et l'image Google Play avec lui. L'icône (des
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
