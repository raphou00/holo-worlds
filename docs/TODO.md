# À faire

## Images à générer

La liste, avec les descriptions prêtes à coller, est à la racine :
[IMAGES-A-GENERER.md](../IMAGES-A-GENERER.md).

## Parties masquées

Les coffres, la collection, la boutique, les missions et la barre d'onglets
sont cachés depuis le 4 décembre 2026, pas supprimés (voir « Masqué » dans
[HOLOWORLDS.md](HOLOWORLDS.md)). À trancher : tout retirer du code, ou en
ramener une partie.

## Les mondes, la carte, le défi du jour (faits le 1er décembre 2026)

Voir [HOLOWORLDS.md](HOLOWORLDS.md). Reste à faire :

- Regarder sur téléphone les **fonds des 20 mondes** (faits le 4 décembre
  2026) : le plateau couvre-t-il bien le centre, les boutons des niveaux
  restent-ils lisibles sur les chemins, les cartes s'empilent-elles sans
  coupure (certaines finissent en haut par du ciel).
- Vérifier sur téléphone que les objets de chaque monde se distinguent bien
  (20 mondes choisis sur planche, jamais joués sur un vrai écran) et changer ceux qui se
  confondent (`WORLDS` dans `content/cascade.js`).
- Des versions holographiques dessinées des bonus des 19 autres mondes
  (aujourd'hui l'image de la collection avec un reflet en CSS).
- Une **récompense pour les étoiles** (ouvrir le monde suivant avec tant
  d'étoiles, par exemple) : pas faite, pour ne bloquer personne.
- Le défi du jour : un classement entre amis demanderait un serveur ; pour
  l'instant on partage son score.

## Le nom

Le jeu s'appelle « Holo Worlds » partout depuis le 3 décembre 2026 (app,
identifiant `app.holoworlds.game`, fiches des stores, sauvegarde
`holoworlds:save` ; les sauvegardes de l'ancien nom sont reprises au
lancement, `src/components/app/rename.ts`). Seule la branche git garde son
nom, `free-holocrate`. Restent l'icône de l'app à refaire avec le nouveau
logo, et à vérifier que le nom est libre sur les deux stores avant de
publier.

## Le jeu des fruits : à vérifier en jouant

Les objectifs variés et les étoiles sont en place depuis le 6 décembre 2026,
réglés avec des robots et **peu essayés à la main**. À regarder sur de
vraies parties, puis à régler dans `src/lib/game/content/cascade.js` :

- **Les objectifs** (`GOALS`) : rééquilibrés le 1er décembre 2026 avec les
  robots (plus de caisses, moins de fruits à récolter en fin de
  progression). À confirmer sur de vraies parties.
- **Les étoiles** (`STARS`) : la troisième doit se mériter sans être hors
  de portée. Les robots en gagnent 1,5 à 2,3 en moyenne.
- **La pomme dorée** sur les niveaux sans objectif d'XP : elle ne sert
  plus qu'aux étoiles. Est-ce compris ?
- **La ligne sous la barre** (coups restants et étoiles) : lisible sur un
  petit écran ?
- **Le reflet holographique**, les rayons du fruit du dragon, les sons :
  pas trop lourds sur un vieux téléphone ?

Piste expérimentale, **à essayer à part avant de la valider** : une autre
taille de plateau et des plateaux de forme irrégulière (cases absentes). Les
règles supposent aujourd'hui un rectangle plein de 7 × 6 (`WIDTH`, `HEIGHT`).

À écarter : tout ce qui fait attendre (vies, minuteries), déjà essayé et
retiré.

## Avant une mise en ligne

Voir [APP.md](APP.md) et [STORE.md](STORE.md).

- Essayer l'app sur de vrais téléphones ([TEST.md](TEST.md)).
- Faire jouer des amis, régler d'après eux.
- Choisir l'identifiant définitif de l'app (`capacitor.config.ts`).
- Ouvrir les comptes développeur, mettre la politique de confidentialité en
  ligne.
- Une vraie sauvegarde en ligne (Game Center, Play Jeux) : la copie de
  secours par code dépanne en attendant.
- Refaire les captures des stores (`bun run app:shots`) à chaque changement
  visible.

## Si le jeu doit rapporter

Rien n'est branché. Dans l'ordre : une pub récompensée choisie par le joueur
(contre une caisse gratuite plus tôt, par exemple), un achat « sans pub »,
puis un album de saison avec une piste payante. Jamais de coffre ni de pièce
vendus. La mesure d'audience a son point d'accroche
(`src/components/app/track.ts`), sans outil branché.

## Ménage restant

- `src/styles/app.css` : les styles du marché, du portefeuille et des pages
  légales sont partis ; il peut rester des règles que plus rien n'utilise,
  à repérer avec un outil de couverture CSS.
- Les coffres s'appellent encore « boîtes » dans une partie des textes et du
  code (`box`, `boxes`) : à unifier si le mot « coffre » est retenu.
