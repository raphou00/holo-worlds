# Sons et musiques de Holo Fruits

Tout est sous licence **CC0** (domaine public) : libre pour un usage personnel ou commercial, sans obligation de citer l'auteur. On le cite quand même ici.

Les fichiers ont été convertis en mp3 avec ffmpeg (27 novembre 2026). Les sons sont en mono et commencent sans silence (le son part à l'instant du toucher), avec un pic à -3 dB. Les deux musiques sont réglées au même volume, sans coupure à la fin, pour boucler. Les volumes relatifs, la hauteur (par exemple le pop qui monte d'une note à chaque enchaînement) et l'endroit où chaque son est joué se règlent dans `src/components/app/sound.ts`.

## Musiques

| Fichier     | Morceau                                 | Auteur                                        | Source                                                |
| ----------- | --------------------------------------- | --------------------------------------------- | ----------------------------------------------------- |
| `lobby.mp3` | Feel Good Island Loop (130 bpm, 51,7 s) | Brandon Morris, mis en boucle par AntumDeluge | https://opengameart.org/content/feel-good-island-loop |
| `game.mp3`  | Buy Something! (bossa nova, 120 bpm)    | CleytonKauffman                               | https://opengameart.org/content/shop-theme            |

« Feel Good Island » est proposé sous CC0 ou OGA-BY 3.0, au choix : on l'utilise sous CC0. Depuis le 30 novembre 2026, ces deux morceaux remplacent la série « Cozy Puzzle » de MintoDog (toujours disponible sur https://opengameart.org/users/mintodog). Les deux sont réglés à la même sonie (-17 LUFS). Les longueurs de boucle (51,6909 s et 88 s, soit 28 et 44 mesures) sont dans `LOOPS`, dans `sound.ts` ; chaque fichier porte 0,3 s du début recopiées après la fin, pour que la boucle ne touche jamais le bord du mp3.

## Sons (`sfx/`)

Packs de Kenney (https://kenney.nl), CC0, sauf `tap.mp3`.

`tap.mp3` est un pop de bulle fabriqué avec ffmpeg (`aevalsrc`), donc sans auteur extérieur. C'est un sinus qui monte de 300 à 750 Hz en 15 ms environ, avec une attaque arrondie de 5 ms et une extinction en 22 ms. Il n'a pas d'aigus : l'ancien clic de Kenney faisait mal aux oreilles.

| Fichier                     | Original                       | Pack             | Rôle                                         |
| --------------------------- | ------------------------------ | ---------------- | -------------------------------------------- |
| `tap.mp3`                   | fait maison (ffmpeg)           | —                | boutons, onglets                             |
| `swipe.mp3`                 | `rollover6`                    | UI Audio         | changer de boîte, échanger deux cases        |
| `merge.mp3`                 | `drop_003`                     | Interface Sounds | Cascade : cases assemblées, chute du plateau |
| `clear.mp3`                 | `glass_002`                    | Interface Sounds | Cascade : cases qui disparaissent            |
| `knock-1/2/3.mp3`           | `impactWood_light_000/002/004` | Impact Sounds    | toucher la caisse                            |
| `crack.mp3`                 | `impactPlank_medium_000`       | Impact Sounds    | la caisse s'ouvre                            |
| `step.mp3`                  | `glass_005`                    | Interface Sounds | la lumière passe d'une rareté à l'autre      |
| `sparkle.mp3`               | `glass_004`                    | Interface Sounds | paillettes (ouverture, objets rares)         |
| `reward-0` … `reward-4.mp3` | `jingles_PIZZI08/16/10/15/02`  | Music Jingles    | objet révélé, du commun au légendaire        |
| `bonus.mp3`                 | `jingles_STEEL10`              | Music Jingles    | bonus qui s'active (coups en plus, clé)      |
| `fanfare.mp3`               | `jingles_STEEL02`              | Music Jingles    | niveau, série complète, fin de partie        |
| `coins.mp3`                 | `handleCoins2`                 | RPG Audio        | pièces reçues                                |
| `buy.mp3`                   | `handleCoins`                  | RPG Audio        | achat d'une caisse                           |
| `gain.mp3`                  | `confirmation_001`             | Interface Sounds | une boîte rejoint la pile                    |
| `nope.mp3`                  | `error_008`                    | Interface Sounds | action refusée                               |

Les jingles de récompense ont été choisis parmi ceux dont la mélodie monte : dans le pack, une moitié descend et sonne comme une défaite.

## Changer un son

Déposer un autre mp3 sous le même nom, puis recharger la page. Si un fichier manque, `sound.ts` joue à sa place le son synthétisé d'avant.

Pour trouver d'autres sons libres :

- Kenney, tout en CC0 : https://kenney.nl/assets/category:Audio (Interface Sounds, UI Audio, Casino Audio, Digital Audio, Impact Sounds, Music Jingles, RPG Audio)
- OpenGameArt, filtrer sur la licence CC0 : https://opengameart.org/art-search-advanced?field_art_type_tid[]=12 (musique) et `[]=13` (sons)
- Freesound, filtrer sur « Creative Commons 0 » : https://freesound.org
- Pixabay (licence Pixabay : gratuite, sans attribution) : https://pixabay.com/sound-effects/ et https://pixabay.com/music/

Autres musiques CC0 à écouter à la place (OpenGameArt) :

- Lobby : « Cozy Puzzle Title » (MintoDog, https://opengameart.org/node/183286) ; « Calm Track » (pmiller, https://opengameart.org/content/calm-track)
- Partie : « Cozy Puzzle In-Game 3 » (MintoDog, https://opengameart.org/content/cozy-puzzle-in-game-3) ; « Shine Blitz » (zesona, https://opengameart.org/content/shine-blitz, plus rapide mais dans un autre style)
