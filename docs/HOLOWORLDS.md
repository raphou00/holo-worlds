# Holo Worlds, le jeu

Holo Worlds est un jeu mobile sans serveur ni compte : on ouvre l'app et on
joue. La partie est gardée sur l'appareil. Cette branche (`free-holocrate`)
ne contient plus que lui : le site à comptes, le marché entre joueurs et la
crypto de test ont été retirés le 1er décembre 2026 (ils vivent sur `main`).

**Le nom.** Holocrate d'abord (d'où le nom de la branche), puis Holo Fruits,
puis **Holo Worlds** le 1er décembre 2026 : depuis que les 20 collections sont
des mondes, seul le premier parle de fruits. Choisi par Raphaël parmi
Holocrate, Holomix et Holo Worlds (Holoquest existe déjà, Holo Match est trop
proche de « Hole Match »). Domaines pas encore vérifiés. Les parties gardées
sous les anciens noms sont reprises (`rename.ts`) ; l'identifiant de l'app
devient `app.holoworlds.game` (rien n'était publié). Le logo dessiné
« Holo Fruits » est rangé dans `art/ui/logo-holofruits.webp` : en attendant
le nouveau (`content/ui-art.json`, `IMAGES-A-GENERER.md`), le nom s'écrit en
lettres dorées. L'icône garde ses fruits pour l'instant.

## La boucle

1. **Le jeu des fruits** (`/play`, « Cascade » dans le code) : un plateau de
   7 × 6 cases. On échange deux cases voisines pour réunir 4 fruits
   identiques ou plus qui se touchent ; le groupe fusionne, donne de l'XP,
   les fruits du dessus tombent.
2. Chaque **niveau** a un **objectif** à remplir en **15 coups** : gagner de
   l'XP, récolter un fruit, casser des caisses ou ouvrir des cages. Réussi :
   on gagne **1 à 3 étoiles** et on passe au suivant. Raté : on rejoue
   aussitôt, sans vie ni attente.
3. Les gros groupes laissent un **bonus** (panier, fruit du dragon, pomme
   dorée) qu'on déclenche en fusionnant juste à côté.
4. Les cases où ça fusionne **s'allument** (jusqu'à trois niveaux). La
   **pomme dorée** lance le mode bonus : chaque case allumée paie de l'XP,
   toutes sans exception, et d'autant plus qu'elle est allumée.

Il n'y a qu'une monnaie, l'XP. En dehors du jeu : l'accueil (le niveau, le
monde, « Jouer » et le défi du jour), la **carte des niveaux** (`/map`, par le
monde affiché sur l'accueil) et le profil (par l'avatar en haut à gauche). Depuis le 4 décembre 2026, **les coffres, la
collection, la boutique, les missions, le cadeau du jour et la barre
d'onglets ne s'affichent plus**. Leur code est toujours là (voir « Masqué »
plus bas) : rien n'a été supprimé, seulement caché.

## Le jeu des fruits en détail

Règles : `src/lib/game/cascade.js`. Réglages : `src/lib/game/content/cascade.js`.

- **Six fruits** (fraise, banane, orange, raisin, pastèque, noix de coco),
  des groupes de **4**.
- **L'XP des fusions** (`POINTS`) : 10 par fruit, 25 de plus par fruit
  au-delà de quatre (c'est le gros groupe préparé qui paie), une réaction en
  chaîne multiplie par 1,5 puis 2.
- **Les niveaux** (`LEVELS`, `level(n)`) : 15 coups, sans fin. L'XP de
  référence monte de 1600 (niveau 1) à 3200 (niveau 60) ; un niveau sur cinq
  demande 12 % de plus.
- **Les objectifs** (`GOALS`, depuis le 6 décembre 2026) : les deux premiers
  niveaux demandent de l'XP, puis quatre sortes tournent.
    - **XP** : gagner l'XP de référence.
    - **Fruit** : fusionner 15 à 18 fruits d'une sorte donnée (21 avant le
      1er décembre 2026 : trop dur passé le niveau 40).
    - **Caisses** : en casser 8 à 13 (le plateau en porte autant au départ ;
      6 à 11 avant le 1er décembre 2026 : trop facile, même au hasard).
    - **Cages** : en ouvrir 6 à 10.
      La barre au-dessus du cadre montre l'objectif, avec son icône.
- **Les étoiles** (`STARS`) : une pour le niveau réussi, la deuxième et la
  troisième à l'XP comptée en fin de niveau. Chaque coup restant ajoute
  80 XP. Les étoiles sont gardées par niveau (`prog.cz.stars`), le total est
  sur l'accueil. Après un niveau réussi sans ses trois étoiles, on peut le
  rejouer tout de suite ; l'ampoule ne se gagne qu'à la première réussite.
- **Les bonus** (`SPECIALS`) restent à la place de la case déplacée ; ils ne
  font partie d'aucun groupe, on les déclenche en fusionnant à côté. Ils ont
  un reflet holographique à l'écran.
    - **Panier** (groupe de 5) : fait exploser les 8 cases autour de lui.
    - **Fruit du dragon** (groupe de 6) : supprime tous les fruits de la
      sorte qu'on vient de fusionner.
    - **Pomme dorée** (groupe de 7, et elle tombe aussi toute seule, environ
      une fois toutes les dix coups) : lance le **mode bonus**. Elle est
      dessinée plus grande que les autres.
- **Le mode bonus** (`BONUS`, `payBonus()`) : chaque case allumée paie 8, 20
  ou 45 XP selon son niveau, puis tout s'éteint. Les fruits restent en
  place. Préparer le plateau (rejouer aux mêmes endroits) avant de toucher
  la pomme est ce qui rapporte le plus.
- **Cage** : un fruit en cage ne se déplace pas ; fusionner avec lui ou à
  côté ouvre la cage. **Caisse en bois** : ni déplaçable ni fusionnable, une
  fusion à côté la casse. Aucun obstacle aux deux premiers niveaux.
- **Coup offert** pour une chaîne de 4 vagues ou un groupe de 8 fruits.
- **Indice** : l'ampoule montre le meilleur échange et coûte une ampoule
  (`BULBS`, 3 au départ, une de plus par niveau réussi, 9 au plus).
- **Plateau bloqué** : s'il n'y a plus aucun échange, les fruits libres sont
  mélangés.
- Sur l'écran : « Niveau N » centré, la barre d'XP sur toute la largeur du
  cadre, les coups restants en petit sous la barre. Pas de barre d'onglets
  ni de défilement ; « Quitter le jeu » est dans les réglages.
- Un **mode d'emploi** en quatre images s'ouvre avant la première partie.
- **Les beaux coups** (1er décembre 2026, rien que de l'écran) : une chaîne
  ou un gros groupe fait apparaître un mot au milieu du plateau (« Super ! »,
  « Génial ! », « Incroyable ! », « Holo-fantastique ! », `praiseRank` dans
  `Cascade.tsx`) avec un arpège ; l'XP de chaque vague saute au milieu du
  groupe ; le plateau tremble quand un bonus explose. À la fin d'un niveau
  réussi, chaque coup restant fait éclater une case et paie ses 80 XP sous
  les yeux (l'XP est déjà comptée par les règles, l'écran la montre coup par
  coup).

## Les mondes

`WORLDS` et `worldOf(n)` dans `content/cascade.js` : tous les **10 niveaux**,
le plateau change d'objets. Il y a un monde par série de la collection, les
**20** (Fruits, Bonbons, Océan, Espace, Jouets, Animaux, Goûter, Jardin,
Plage, Hiver, École, Musique, Sport, Peluches, Dinosaures, Véhicules,
Cuisine, Arts plastiques, Contes et magie, Trésors : 200 niveaux), puis on
repart des fruits. Six objets par monde, parmi les moins rares de la série,
choisis pour ne pas se confondre (couleur et silhouette). **Les trois objets
les plus rares de la série sont les trois bonus du monde** (idée de Raphaël,
comme pour les fruits) : le moins rare des trois fait le panier (groupe de
5), le suivant le fruit du dragon (6), le plus rare la pomme dorée (7). Les
fruits gardent leurs bonus holographiques dessinés ; les autres mondes
prennent l'image de la collection, avec le même reflet holographique. Les
règles ne regardent que la sorte (0 à 5) et le rôle du bonus : la difficulté
ne change pas d'un monde à l'autre. L'icône d'un monde est
`art/future/badge-<série>.webp`.

**La carte** (`views/Map.tsx`) montre les mondes ouverts et le suivant
(fermé), chacun avec son chemin de 10 niveaux, les étoiles de chaque niveau
réussi et le niveau en cours qui bat. Toucher un niveau réussi le rejoue ;
une partie en cours d'un autre niveau est alors abandonnée, sans rien perdre.

## Le défi du jour

`createDaily`, `startDaily`, `dailyInfo` dans `cascade.js`, `DAILY` dans
`content/cascade.js`, action `daily-start`. Le même plateau pour tout le
monde ce jour-là (la graine est la date de l'appareil) **et les mêmes fruits
qui tombent** (le hasard de chaque coup vient de la date et du numéro du
coup) : deux joueurs qui font les mêmes échanges ont le même score. Les
essais sont **libres** depuis le 3 décembre 2026 (avant : un seul par jour) :
chaque essai repart du même défi, rejouer revient à chercher de meilleurs
échanges, et le jour garde le meilleur score et les meilleures médailles
(`prog.daily` : `score`, `stars`, `tries`). Le lobby montre ce record avec
un bouton « Rejouer », le bilan propose « Rejouer le défi ». 15 coups, pas d'objectif qui arrête la
partie : on garde l'XP. Médailles bronze, argent, or à 1 ; 1,4 ; 1,8 fois
l'XP de référence du niveau 12 (dans les étoiles de la partie). Les objets
viennent d'un monde qui change chaque jour. Le bilan propose de **partager**
le score. Le défi ne fait pas avancer les niveaux.

**Le partage** (défi du jour et niveau réussi, 4 décembre 2026) : un
**message texte**, sans image : le score, les étoiles (ou les médailles),
« Viens jouer, c'est gratuit ! » et l'adresse du jeu (`SITE_URL` dans
`src/lib/site.ts`, https://holo-worlds.vercel.app), dont la messagerie fait
un lien. Une image du score a été essayée le même jour puis retirée :
WhatsApp laissait tomber le texte, donc le lien, dès qu'une image partait
avec. **L'aperçu sous le lien** vient du site, comme pour les jeux mobiles :
balises Open Graph et Twitter dans `src/app/layout.tsx`, bannière
`public/og.jpg` (1200 × 630 : le décor des mondes généré par Gemini, sans
lettres, et le vrai logo posé dessus), le nom et une phrase
(`shell.meta.description`, en anglais, la langue par défaut : une page
statique n'en a qu'une). Les messageries gardent l'aperçu en cache : une
nouvelle bannière prend un nouveau nom de fichier. Le partage du navigateur
(`navigator.share`) d'abord ; dans l'app Android, dont la WebView ne l'a pas,
celui de Capacitor (`shareNative`, `native.ts`) ; sinon le message est
copié.

### Mesure

`bun scripts/cascade/mesure.mjs` fait jouer trois robots (le robot attentif
joue pour l'objectif du niveau). Le 1er décembre 2026 (après le réglage des
fruits et des caisses), niveaux réussis et étoiles moyennes des niveaux
réussis :

| Niveau | Objectif   | Au hasard   | Attentif    |
| ------ | ---------- | ----------- | ----------- |
| 1      | 1600 XP    | 63 %, 2,2 ★ | 87 %, 2,2 ★ |
| 3      | 15 fruits  | 68 %, 2,0 ★ | 85 %, 2,3 ★ |
| 4      | 8 caisses  | 68 %, 2,0 ★ | 92 %, 2,3 ★ |
| 6      | 6 cages    | 70 %, 1,8 ★ | 88 %, 2,1 ★ |
| 20     | 2350 XP    | 35 %, 1,8 ★ | 60 %, 1,6 ★ |
| 30     | 9 cages    | 63 %, 1,3 ★ | 83 %, 1,5 ★ |
| 34     | 11 caisses | 48 %, 1,4 ★ | 72 %, 1,7 ★ |
| 39     | 17 fruits  | 53 %, 1,1 ★ | 72 %, 1,4 ★ |
| 45     | 19 fruits  | 35 %, 1,2 ★ | 62 %, 1,3 ★ |
| 60     | 11 cages   | 43 %, 1,2 ★ | 65 %, 1,2 ★ |

Avant ce réglage : 6 caisses au niveau 4 réussies 80 % du temps au hasard,
22 fruits au niveau 45 réussis 40 % du temps par le robot attentif.

Ce sont des robots : la difficulté ressentie reste à vérifier sur de vraies
parties ([TEST.md](TEST.md)).

## Masqué (4 décembre 2026)

Toujours dans le code, plus à l'écran :

- la barre d'onglets (`SHOW_DOCK` dans `App.tsx`) ;
- les pages `/boxes`, `/collection`, `/shop`, `/history`, `/odds` (`HIDDEN`
  dans `App.tsx` : elles affichent l'accueil) ;
- le solde en haut, les missions, le cadeau du jour, la caisse gratuite, le
  podium, le rappel sur téléphone ;
- les règles des coffres et de l'album (`boxes.js`, `season.js`), qui ne sont
  plus appelées par le jeu.

À décider : les supprimer pour de bon, ou les ramener sous une autre forme.
Les sections qui suivent décrivent ces parties masquées.

## Les coffres

Dix coffres, du moins cher au plus cher (`src/lib/game/content/boxes.js`) :

| Identifiant | Nom affiché     | Prix                                               |
| ----------- | --------------- | -------------------------------------------------- |
| `wood`      | Caisse en bois  | offerte (une toutes les 6 heures, deux en réserve) |
| `toy`       | Coffre à jouets | 20                                                 |
| `candy`     | Boule à bonbons | 50                                                 |
| `gift`      | Paquet cadeau   | 100                                                |
| `ocean`     | Coquillage      | 200                                                |
| `space`     | Fusée           | 350                                                |
| `star`      | Coffre étoilé   | 500                                                |
| `magic`     | Coffre magique  | 750                                                |
| `gold`      | Coffre d'or     | 1000                                               |
| `holo`      | Coffre holo     | 1500                                               |

Un coffre porte le nom de son dessin (`art/future/crate-<id>.webp`).
Jusqu'au 1er décembre 2026 ils portaient les noms du temps du casino
(bazaar, street, arcade, neon, club, casino, palace, crown) : une sauvegarde
plus ancienne est reprise sous les nouveaux noms (`BOX_ALIASES`).

- Chaque coffre a sa propre liste d'objets, avec des chances en 1/100000.
  En moyenne un coffre rend **92 %** de son prix (`tests/boxes.test.js`).
- **Le tirage est honnête**, c'est une règle : l'objet est tiré avec
  exactement les chances affichées (page `/odds`), jamais de chance qui
  dépend de ce que le joueur possède. Pas de garantie anti-malchance, donc.
- Les sommes sont en centimes entiers dans le code (`2000` = 20 pièces).

## Ce qui revient chaque jour

- La **caisse en bois** gratuite, toutes les 6 heures.
- Le **cadeau du jour** : sept cases, des pièces puis des coffres de plus en
  plus beaux ; manquer un jour ne remet rien à zéro.
- Quatre **missions** : jouer 2 parties de Cascade, ouvrir 3 coffres, prendre
  la caisse gratuite, échanger un doublon. Les quatre réussies : un coffre.
- Un **niveau** de collectionneur (de l'XP à chaque coffre ouvert), un coffre
  offert à chaque niveau.

## L'album de saison

`src/lib/game/season.js`, en haut de la collection. Des saisons de six
semaines : 20 objets à trouver pendant la saison, un coffre à 5, 10, 15 et
20 objets. Le **joker** échange 8 doublons (les moins chers d'abord) contre
un objet manquant de l'album. Le tirage des coffres ne change pas : l'album
regarde seulement ce qui sort.

## Rien n'est vendu

Les pièces et les coffres se gagnent en jouant. Des coffres au contenu
aléatoire payés en vrai argent vaudraient PEGI 16 en Europe (depuis juin 2026) : incompatible avec un jeu tout public. Si le jeu doit rapporter un
jour, ce sera par une pub choisie par le joueur ou un achat sans hasard
(voir [TODO.md](TODO.md)).

## Essayé puis retiré

Pour ne pas le refaire sans y repenser :

- **Les étapes à objectifs et les vies qui se rechargent** (30 novembre – 1er
  décembre 2026) : chaque étape demandait de briser tant de glaces ou de
  faire exploser tant de cases en 16 tours ; ratée, elle coûtait une vie,
  rendue au bout de 20 minutes. Retiré : ce fonctionnement de jeu mobile
  classique ne plaisait pas. Parties avec lui : les étoiles, la série de
  victoires, la seconde chance, les coffres débloqués par étape.
- **Le pass de saison** et **le week-end à étoiles doubles** : retirés le
  même jour.
- **L'achat de pièces**, **les éclats et la fabrication d'objets**.

- **La marée de glace, le joker, la bombe et l'éclair** (2 – 3 décembre 2026) : la glace montait du bas et finissait la partie. Remplacés par
  l'objectif en coups comptés, les cages, les caisses et les trois bonus
  fruits.

- **La clé, les pièces, les objets et leur pouvoir dans la partie** (jusqu'au
  4 décembre 2026) : la clé révélait des prix sur les cases allumées, mais
  une case sur deux ne donnait rien. Remplacés par l'XP seule et la pomme
  dorée, qui fait payer toutes les cases. La pomme ne double plus les
  points.

Les niveaux à objectif sont revenus le 3 décembre 2026, mais **sans vies ni
attente** : c'est cela qui ne plaisait pas, pas l'objectif.

## Le code

- `src/lib/game/` : les règles, en fonctions pures, sans React ni Next
  (`boxes.js`, `cascade.js`, `season.js`, le contenu dans `content/`,
  `engine.ts` qui joue une action sur la sauvegarde). Testées dans `tests/`.
- `src/components/app/` : l'appli. `App.tsx` garde l'état et choisit la vue
  d'après l'adresse ; `local.ts` lit et écrit la sauvegarde (`holoworlds:save`
  dans le stockage de l'appareil) ; les vues sont dans `views/`.
- `src/app/` : une page par vue, qui monte toutes la même appli
  (`layout.tsx`, `AppShell.tsx` pour la langue).
- `messages/` : les textes, en français (référence), anglais et allemand.
- `art/` : les images et les sons ; `content/` : le catalogue des objets et
  les descriptions qui servent à générer les images (`scripts/art/`).
