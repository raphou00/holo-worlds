// Le layout racine du jeu.
//
// Holo Worlds est une appli sans serveur : la partie vit sur l'appareil, et ces pages ne font que monter la même
// appli (une page par vue, pour qu'elle ait une adresse). `bun run dev` les sert telles quelles ; `bun run
// app:build` les exporte en fichiers statiques (out/) pour l'app mobile (docs/APP.md). Les textes des trois langues
// sont embarqués, et la langue se décide sur l'appareil (AppShell.tsx).
import "@/styles/base.css";
import "@/styles/app.css";
import "@/styles/royaume.css";
import type { ReactNode } from "react";
import AppShell from "@/components/app/AppShell";
import { routing } from "@/i18n/routing";
import { presentUiArt } from "@/lib/ui-art";
import { SITE_URL } from "@/lib/site";
import en from "../../messages/en.json";

/* L'aperçu du lien (Open Graph), comme les jeux mobiles : WhatsApp,
   Messages, Discord… montrent la bannière (public/og.jpg, 1200 × 630, le
   décor des mondes et le vrai logo), le nom et une phrase sous l'adresse
   qu'on partage. Une seule langue possible pour une page statique : celle
   par défaut du jeu, l'anglais. Les messageries gardent l'aperçu en cache :
   après un changement d'image, en changer le nom (og.jpg → og-2.jpg). */
const description = en.shell.meta.description;
export const metadata = {
    metadataBase: new URL(SITE_URL),
    title: "Holo Worlds",
    description,
    icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
    openGraph: {
        type: "website",
        url: SITE_URL,
        siteName: "Holo Worlds",
        title: "Holo Worlds",
        description,
        images: [
            {
                url: `${SITE_URL}/og.jpg`,
                width: 1200,
                height: 630,
                alt: "Holo Worlds",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Holo Worlds",
        description,
        images: [`${SITE_URL}/og.jpg`],
    },
};
export const viewport = {
    themeColor: "#3a8ff0",
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover" as const,
};

/* Les espaces de textes envoyés au navigateur (messages/<langue>.json et
   messages/game.<langue>.json). */
const CLIENT = ["shell", "app"];
const GAME = ["content", "ledger", "api"];
const messagesOf = async (locale: string) => {
    const app = (await import(`../../messages/${locale}.json`))
        .default as Record<string, unknown>;
    const game = (await import(`../../messages/game.${locale}.json`))
        .default as Record<string, unknown>;
    return Object.fromEntries([
        ...CLIENT.map((ns) => [ns, app[ns]]),
        ...GAME.map((ns) => [ns, game[ns]]),
    ]);
};

export default async function AppRoot({ children }: { children: ReactNode }) {
    const messages = Object.fromEntries(
        await Promise.all(
            routing.locales.map(async (l) => [l, await messagesOf(l)] as const)
        )
    );
    return (
        <html lang={routing.defaultLocale}>
            <body>
                {children}
                {/* Les images du décor présentes dans art/ (src/lib/ui-art.ts). */}
                <AppShell messages={messages} uiArt={await presentUiArt()} />
            </body>
        </html>
    );
}
