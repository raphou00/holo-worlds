# L'app mobile (Capacitor)

Le jeu se construit en app pour Android et iOS : les mêmes pages que
`bun run dev`, exportées en fichiers statiques et emballées par
[Capacitor](https://capacitorjs.com). Aucun serveur, aucun compte : la partie
vit sur le téléphone.

## Construire

```bash
bun run app:build      # export statique dans out/, puis copie dans android/ et ios/
bun run app:android    # ouvre le projet dans Android Studio
bun run app:ios        # ouvre le projet dans Xcode (sur un Mac)
```

La copie (`bunx cap sync`) demande **Node 22 ou plus** (Capacitor 8) : avec
un Node plus ancien, l'export se fait puis la copie s'arrête
(« The Capacitor CLI requires NodeJS >=22.0.0 »). Avec nvm : `nvm use 24`
avant `bun run app:build`.

Les plugins Capacitor : `@capacitor/app` (bouton retour d'Android),
`@capacitor/local-notifications` (rappels, plus montés pour le moment),
`@capacitor/share` (le partage du score sur Android, `shareNative` dans
`native.ts`, depuis le 4 décembre 2026). Rester sur leurs versions 8 tant que l'app est en
Capacitor 8 : leurs versions 9 demandent `@capacitor/core` 9.

Il faut Android Studio (Android) et Xcode (iOS, sur un Mac) : c'est là qu'on
lance l'app sur un téléphone ou un émulateur, et qu'on fabrique le fichier à
envoyer aux stores. Pour essayer l'app sans rien installer :

```bash
bun run app:build
```

```bash
npx serve out
```

## Comment ça marche

- `HOLOWORLDS_APP=1` (posé par `scripts/app/build.mjs`) fait passer
  `next.config.ts` en export statique. Seuls les fichiers `.tsx` de
  `src/app/` comptent alors comme pages : la route
  `src/app/art/[...path]/route.ts`, qui sert les images en développement,
  est laissée de côté.
- Les images et les sons de `art/` sont copiés dans `out/art`.
- `bunx cap sync` recopie `out/` dans `android/` et `ios/`.
- Le build retire `.next/types` en finissant, pour ne pas gêner
  `bun run type-check`.

## Ce que l'app fait en plus du navigateur

- **Bouton retour d'Android** : revient d'une vue, quitte depuis l'accueil
  (`native.ts`).
- **Un rappel local** (`native.ts`, `NativeReminders.tsx`) : « ta boîte
  gratuite est prête », programmé quand l'app passe en arrière-plan, annulé
  quand on revient. Le droit de prévenir est demandé une fois, après la
  première partie jouée. Un rappel au plus par absence, jamais de relance.
- La **copie de secours** du profil (un code à copier pour emporter sa
  partie) marche partout, navigateur compris.

## Prêt à brancher

- **La mesure d'audience** : `src/components/app/track.ts`. Les événements
  utiles partent déjà (partie commencée, finie, coffre ouvert, mode d'emploi
  fini) mais ne vont nulle part tant qu'aucun outil n'est inscrit par
  `onTrack()`. Ils ne disent jamais qui joue.
- **La pub et les achats** : rien n'est écrit. Voir [TODO.md](TODO.md).

## À faire avant une mise en ligne

1. **Essayer sur de vrais téléphones.** Le build a été vérifié dans un
   navigateur (jeu, navigation, rechargement, langues, aucun fichier
   manquant) ; le bouton retour, le rappel et les projets Android / iOS
   n'ont jamais tourné sur un appareil.
2. **Choisir l'identifiant de l'app** (`appId` dans `capacitor.config.ts`,
   provisoirement `app.holoworlds.game`) : il ne se change plus après la
   publication. Le remplacer, puis `bunx cap sync`, ou supprimer `android/` et
   `ios/` et les recréer (`bunx cap add android`, `bunx cap add ios`).
3. **Icônes et écran de lancement** : posés partout par
   `scripts/art/finish_holo.py icone natif lancement`, à revoir sur un vrai
   téléphone. Ne pas relancer `bunx @capacitor/assets generate`, qui les
   écraserait.
4. **Vraie sauvegarde en ligne** (Game Center, Play Jeux) : la copie de
   secours par code dépanne, elle ne remplace pas une sauvegarde automatique.
5. **Comptes développeur**, puis les fiches des stores, prêtes dans
   [STORE.md](STORE.md) (textes, captures, classement d'âge,
   confidentialité). Les tests entre amis : [TEST.md](TEST.md). La
   promotion : [PROMO.md](PROMO.md).
