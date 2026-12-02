# Holo Worlds

Un jeu de casse-tête et de collection, pour téléphone. On joue à **Cascade**
(échanger des cases pour former des groupes de 5), on gagne des pièces et des
coffres, on les ouvre pour compléter une collection de **248 objets** en 20
séries.

Pas de serveur, pas de compte, rien à acheter : la partie vit sur l'appareil.

## Lancer

```bash
bun install
```

```bash
bun run dev
```

Puis `http://localhost:3000`, ou `http://<ip-du-mac>:3000` depuis un téléphone
sur le même Wi-Fi.

## L'app mobile

```bash
bun run app:build
```

Exporte le jeu en fichiers statiques et les copie dans les projets Android et
iOS (Capacitor). Voir [docs/APP.md](docs/APP.md).

## Docs

- [docs/HOLOWORLDS.md](docs/HOLOWORLDS.md) : le jeu, ses règles, ses réglages, les décisions prises.
- [docs/TODO.md](docs/TODO.md) : ce qu'il reste à faire.
- [docs/APP.md](docs/APP.md) : l'app mobile.
- [docs/TEST.md](docs/TEST.md) : faire tester le jeu.
- [docs/STORE.md](docs/STORE.md), [docs/PROMO.md](docs/PROMO.md) : les fiches des stores, la promotion.
- [docs/ITEMS.md](docs/ITEMS.md) : tous les objets (généré par `bun run items:doc`).
- [docs/CASCADE-ART.md](docs/CASCADE-ART.md) : les images du plateau.

Les versions d'avant (le casino Pounwin, l'app de boîtes) sont gardées sur les
branches `pounwin-save-1`, `pounwin-save-2`, `pounwin-save-3` et le tag
`boites-v1`. La version à comptes, marché et crypto de test vit sur `main`.
