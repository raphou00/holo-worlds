"use client";

import { useEffect, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import type { Locale } from "@/i18n/routing";
import App from "./App";
import { pickLocale } from "./locale";
import { startNative } from "./native";

/* La coquille du jeu : elle choisit la langue sur l'appareil (locale.ts),
 * donne les textes à next-intl et monte l'appli. Il n'y a pas de serveur
 * pour le faire : le site de développement et l'app mobile sont les mêmes
 * pages statiques.
 *
 * Rien ne s'affiche avant le premier effet : la page est la même pour tout
 * le monde, la langue n'est connue qu'une fois sur l'appareil. */

type Messages = Parameters<typeof NextIntlClientProvider>[0]["messages"];

export default function AppShell({
    messages,
    uiArt,
}: {
    messages: Record<string, Messages>;
    uiArt: string[];
}) {
    const [locale, setLocale] = useState<Locale | null>(null);
    useEffect(() => {
        const l = pickLocale();
        document.documentElement.lang = l;
        // La langue n'est lisible que sur l'appareil, donc après le montage.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLocale(l);
        // Bouton retour d'Android, notifications locales (native.ts).
        void startNative();
    }, []);
    if (!locale) return null;
    return (
        <NextIntlClientProvider
            locale={locale}
            messages={messages[locale]}
            timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone}
        >
            <App uiArt={uiArt} />
        </NextIntlClientProvider>
    );
}
