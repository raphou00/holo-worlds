# Fiches des stores (Google Play, App Store)

Tout ce qu'il faut pour remplir les deux fiches : les textes dans les trois
langues, les captures, les réponses au classement d'âge et le texte de
confidentialité. Rien n'est publié : ce document prépare la mise en ligne,
qui demande un compte développeur (voir [APP.md](APP.md)).

## Captures d'écran

`store/screenshots/<fr|en|de>/` : trois captures par langue, 1290 × 2796
(iPhone 6,7 pouces, format accepté aussi par Google Play). Elles se refont
avec :

```bash
bun run app:build
```

```bash
bun run app:shots
```

Ordre conseillé : 2 (plateau), 3 (fin de partie), 1 (accueil).

Il manque encore : une icône au fond dessiné (aujourd'hui un bleu uni), une
image de présentation 1024 × 500 pour Google Play, et une vidéo d'aperçu de
15 à 20 secondes (voir [PROMO.md](PROMO.md)).

## Textes

Limites : nom 30 caractères ; sous-titre App Store 30 ; description courte
Google Play 80 ; description longue 4000 ; mots-clés App Store 100 (séparés
par des virgules, sans espaces).

### Français

- **Nom** : Holo Worlds
- **Sous-titre** : Casse-tête de fruits
- **Description courte** : Fusionne les fruits, allume le plateau et déclenche la pomme dorée.
- **Mots-clés** : casse-tête,puzzle,match,fruits,fusion,niveaux,détente,famille,hors ligne
- **Description** :

    Échange, fusionne, grimpe de niveau !

    Réunis 4 fruits identiques ou plus pour les fusionner et gagne assez
    d'XP avant ton dernier coup. Les gros groupes laissent un panier, un
    fruit du dragon ou une pomme dorée. Les cases qui fusionnent s'allument :
    déclenche la pomme dorée et chacune paie de l'XP.

    - Des niveaux sans fin, sans vies ni attente
    - Trois bonus holographiques à préparer
    - Des cages et des caisses à libérer
    - Sans compte, sans connexion : on ouvre et on joue
    - Aucun achat, aucune publicité

### English

- **Name**: Holo Worlds
- **Subtitle**: Fruit puzzle
- **Short description**: Merge the fruits, light up the board and trigger the golden apple.
- **Keywords**: puzzle,match,fruit,merge,levels,relax,family,casual,offline
- **Description**:

    Swap, merge, level up!

    Join 4 or more matching fruits to merge them and earn enough XP before
    your last move. Big groups leave a basket, a dragon fruit or a golden
    apple. Merged tiles light up: trigger the golden apple and each one pays
    XP.

    - Endless levels, no lives and no waiting
    - Three holographic bonuses to set up
    - Cages and crates to break open
    - No account, no sign-in: open and play
    - No purchases, no ads

### Deutsch

- **Name**: Holo Worlds
- **Untertitel**: Früchte-Puzzle
- **Kurzbeschreibung**: Verbinde die Früchte, bring das Feld zum Leuchten und löse den goldenen Apfel aus.
- **Keywords**: knobeln,puzzle,match,früchte,verbinden,level,entspannen,familie,offline
- **Beschreibung**:

    Tauschen, verbinden, aufsteigen!

    Verbinde 4 oder mehr gleiche Früchte und hole genug XP vor deinem
    letzten Zug. Große Gruppen hinterlassen einen Korb, eine Drachenfrucht
    oder einen goldenen Apfel. Verbundene Felder leuchten: Löse den goldenen
    Apfel aus, und jedes zahlt XP.

    - Endlose Level, ohne Leben und ohne Wartezeit
    - Drei holografische Boni zum Vorbereiten
    - Käfige und Kisten zum Aufbrechen
    - Ohne Konto, ohne Anmeldung: öffnen und spielen
    - Keine Käufe, keine Werbung

## Classement d'âge

Réponses au questionnaire (IARC sur Google Play, questionnaire d'Apple),
pour l'app telle qu'elle est aujourd'hui. À relire le jour de la soumission :
les questionnaires changent, et ajouter de la pub ou un achat change les
réponses.

| Question                                                | Réponse | Pourquoi                                                            |
| ------------------------------------------------------- | ------- | ------------------------------------------------------------------- |
| Violence, peur, langage, sexe, drogues                  | Non     | Rien de tout cela dans le jeu                                       |
| Jeux d'argent réels ou simulés                          | Non     | Ni mise, ni table, ni machine ; plus aucun mot de casino dans l'app |
| Achats dans l'app                                       | Non     | Rien n'est vendu                                                    |
| Objets aléatoires **payants** (loot box)                | Non     | Plus de coffres ni de pièces dans le jeu                            |
| Contenu aléatoire non payant                            | Non     | Le jeu ne donne que de l'XP                                         |
| Publicité                                               | Non     | Aucune régie branchée                                               |
| Échanges entre joueurs, discussion, partage de position | Non     | Jeu hors ligne, sans compte                                         |
| Données collectées                                      | Aucune  | Voir plus bas                                                       |

Attendu : PEGI 3 ou 7, App Store 4+. **Ne pas inscrire l'app dans la
catégorie « Enfants » d'Apple ni dans le programme Familles de Google** tant
que la pub n'est pas choisie : ces programmes imposent des régies certifiées
et ferment presque toute publicité.

Ce qui ferait monter le classement, et qu'il faut donc éviter : vendre des
pièces ou des coffres (PEGI 16 depuis juin 2026), des offres à durée limitée
payantes, punir l'absence (le jeu ne retire jamais rien à qui ne vient pas,
et il n'a ni vies ni attente).

Pays : en Belgique et aux Pays-Bas, les coffres payants posent problème ;
ici ils ne le sont pas, aucune restriction à prévoir.

## Confidentialité

Les deux stores demandent une adresse de politique de confidentialité. Le
texte ci-dessous est exact pour l'app actuelle ; il doit être mis en ligne
quelque part (une simple page suffit) et son adresse collée dans la fiche.
À faire relire avant publication, et à mettre à jour dès qu'une régie
publicitaire ou un outil de mesure est branché.

> **Holo Worlds, confidentialité.** Holo Worlds ne crée pas de compte et ne
> collecte aucune donnée personnelle. Ta partie (niveau, scores,
> pseudo choisi) est enregistrée uniquement sur ton appareil et n'est
> envoyée à personne. L'app ne contient ni publicité, ni outil de mesure
> d'audience, ni achat. L'app n'envoie aucune notification. Désinstaller l'app efface ta partie ; le profil propose une
> copie de secours, un code que tu gardes toi-même. Contact : [adresse à
> indiquer].

Formulaires « sécurité des données » (Google) et « confidentialité de
l'app » (Apple) : aucune donnée collectée, aucune donnée partagée.

## Avant d'envoyer

1. Choisir l'identifiant définitif de l'app (`capacitor.config.ts`).
2. Essayer l'app sur de vrais téléphones ([TEST.md](TEST.md)).
3. Mettre la politique de confidentialité en ligne.
4. Dessiner le fond de l'icône et l'image de présentation.
5. Google Play : un compte personnel récent doit d'abord faire tester l'app
   par un groupe fermé avant de pouvoir publier (règle de Google, à vérifier
   à l'ouverture du compte).
