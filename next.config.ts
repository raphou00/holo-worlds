import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// next-intl : la liste des langues (src/i18n/). Les textes sont donnés à l'appli par src/app/layout.tsx.
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/* L'app mobile (Capacitor) : `bun run app:build` pose HOLOWORLDS_APP=1, et le
   jeu devient un export statique (dossier out/). Seuls les fichiers `.tsx`
   de src/app/ comptent alors comme pages : la route src/app/art/[...path]
   (un `.ts`), qui sert les images en développement, est laissée de côté ;
   le script de build copie art/ dans out/art à la place. Voir docs/APP.md. */
const APP = process.env.HOLOWORLDS_APP === "1";

const nextConfig: NextConfig = {
    ...(APP
        ? {
              output: "export" as const,
              pageExtensions: ["tsx"],
              // Une page par dossier (play/index.html) : c'est ce que le
              // serveur de fichiers de Capacitor sait servir.
              trailingSlash: true,
          }
        : {}),
    devIndicators: false,
    // Pas d'AGENTS.md généré à la racine : l'avertissement Next.js 16 est
    // déjà dans CLAUDE.md.
    agentRules: false,
    images: { unoptimized: true },
    // Pour jouer depuis un téléphone sur le Wi-Fi de la maison
    // (http://<ip-du-mac>:3000) : sans ça, Next 16 bloque les scripts de dev
    // venant d'une autre origine que localhost et la page ne s'anime jamais.
    // Seulement les adresses de réseau local, et le nom Bonjour du Mac.
    allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
};

export default withNextIntl(nextConfig);
