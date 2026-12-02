import { defineRouting } from "next-intl/routing";

/* Les langues du site. Les adresses sont les mêmes dans toutes les langues
   (`/quests`, jamais `/en/quests`) : la langue vient du cookie NEXT_LOCALE,
   posé par le sélecteur, sinon du navigateur, sinon l'anglais. Une langue de plus =
   une entrée ici, un fichier dans messages/ et une traduction du casino
   (messages/game.<langue>.json).
   L'anglais est la langue par défaut depuis le 20 novembre 2026 : c'est celle
   des visiteurs dont le navigateur ne parle ni français ni allemand, et celle
   que lisent les moteurs de recherche. Le français reste la langue de
   référence : les textes s'écrivent d'abord en français (tests/i18n.test.js
   compare les autres langues à lui) et la version française des pages
   légales fait foi. */
export const routing = defineRouting({
    locales: ["fr", "en", "de"],
    defaultLocale: "en",
    localePrefix: "never",
});

export type Locale = (typeof routing.locales)[number];
