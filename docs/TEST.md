# Faire tester Holo Worlds

Le jeu n'a été réglé que par un robot et vérifié dans un navigateur. Avant
toute dépense (compte développeur, publicité), il faut le voir joué par de
vraies personnes. Cinq à dix amis suffisent pour trouver l'essentiel.

## Comment

- Sur le Wi-Fi de la maison : `bun run dev`, puis `http://<ip-du-mac>:3000`.
- Ou l'app : `bun run app:build`, puis Android Studio ou Xcode ([APP.md](APP.md)).
- Ne rien expliquer. Regarder la personne jouer dix minutes, se taire, noter.
- Revenir la voir trois jours après : a-t-elle rejoué d'elle-même ?

## Ce qu'on regarde

| Moment            | Question                                                         | Si non                                                                          |
| ----------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Première minute   | Comprend-elle qu'il faut 4 cases, pas 3 ?                        | Revoir le mode d'emploi, ou faire jouer le premier coup par une main qui montre |
| Première clé      | Comprend-elle d'où viennent les pièces ?                         | Le texte sous le plateau ne suffit pas                                          |
| Paniers, dragons  | Prépare-t-elle un groupe de 5 exprès après la troisième partie ? | Les montrer plus tôt, ou baisser `make` dans `SPECIALS` (content/cascade.js)    |
| Fin de partie     | Relance-t-elle tout de suite ? Combien de fois ?                 | Il manque un enjeu : voir les pistes de [TODO.md](TODO.md)                      |
| Coffres           | Ouvre-t-elle ceux qu'elle gagne ? Va-t-elle voir la collection ? | Le lien entre les deux n'est pas assez visible                                  |
| Album             | Le trouve-t-elle sans qu'on le montre ?                          | Le faire apparaître depuis l'accueil                                            |
| Fin de séance     | Pourquoi s'arrête-t-elle ?                                       | La raison la plus citée est le prochain réglage à faire                         |
| Trois jours après | A-t-elle rejoué ? Pourquoi ?                                     | Sans retour spontané, la pub ne servira à rien                                  |

## Ce qu'on note par personne

Âge approximatif, téléphone, parties jouées en dix minutes, meilleur score,
premier moment d'hésitation, première phrase dite à voix haute, et si elle a
rejoué.

## Sur un vrai téléphone, en plus

- L'app se lance, sans écran blanc ni décalage sous l'encoche.
- Le bouton retour d'Android revient d'une vue, et quitte depuis l'accueil.
- Le droit d'envoyer un rappel est demandé après la première partie.
- Un rappel arrive quand la boîte gratuite est prête ; aucun si l'app est
  ouverte.
- La partie est toujours là après avoir fermé puis rouvert l'app.
- La copie de secours : copier le code, effacer les données de l'app,
  restaurer.
- Le son démarre et se coupe avec les réglages ; pas de musique quand l'app
  est en arrière-plan.

## Régler ensuite

Tout se règle dans deux fichiers, sans toucher aux règles :
`src/lib/game/content/cascade.js` (tours, clé, obstacles, bonus) et
`src/lib/game/content/boxes.js` (missions, cadeau du jour, prix). Après un
changement, `bun scripts/cascade/mesure.mjs` redonne ce que rapporte une
partie jouée par un robot.
