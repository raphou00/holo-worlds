/* Point d'entrée de la version web autonome (build.mjs) : ce que fait
 * src/app/layout.tsx, sans Next. */
import { createRoot } from "react-dom/client";
import AppShell from "@/components/app/AppShell";
import fr from "../../messages/fr.json";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import gfr from "../../messages/game.fr.json";
import gen from "../../messages/game.en.json";
import gde from "../../messages/game.de.json";

declare const UI_ART: string[];

type M = Record<string, unknown>;
const pick = (app: M, game: M) => ({
    shell: app.shell,
    app: app.app,
    content: game.content,
    ledger: game.ledger,
    api: game.api,
});
const messages = {
    fr: pick(fr, gfr),
    en: pick(en, gen),
    de: pick(de, gde),
};

createRoot(document.getElementById("root")!).render(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <AppShell messages={messages as any} uiArt={UI_ART} />
);
