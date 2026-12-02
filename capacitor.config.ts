import type { CapacitorConfig } from "@capacitor/cli";

/* L'app mobile de Holo Worlds : le dossier out/ (`bun run app:build`)
   emballé pour Android et iOS. Voir docs/APP.md.

   `appId` est l'identité de l'app sur les stores : on ne peut plus le changer
   une fois l'app publiée. « app.holoworlds.game » est un choix provisoire, à
   remplacer par un identifiant au nom de domaine du compte développeur qui
   publiera (puis `bunx cap sync`), AVANT la première mise en ligne. */
const config: CapacitorConfig = {
    appId: "app.holoworlds.game",
    appName: "Holo Worlds",
    webDir: "out",
    android: {
        // Le ciel du jeu derrière la page, le temps qu'elle se charge.
        backgroundColor: "#3a8ff0",
    },
    ios: {
        backgroundColor: "#3a8ff0",
        contentInset: "never",
    },
    plugins: {
        LocalNotifications: {
            iconColor: "#f0a020",
        },
    },
};

export default config;
