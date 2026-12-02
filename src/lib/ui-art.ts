import { access } from "node:fs/promises";
import path from "node:path";
import { UI_ART_SLOTS } from "@/components/app/uiArtSlots";

/* Les images du décor réellement présentes dans art/ (sans extension,
 * « ui/bg-sky »…). Avant, le navigateur essayait chaque fichier et laissait
 * un « GET … 404 » rouge dans la console pour chaque image pas encore
 * générée : le repli CSS marchait, mais la console criait. Le layout regarde
 * donc le disque à chaque rendu et ne donne à l'appli que ce qui existe.
 * Déposer un fichier dans art/ui/ puis recharger la page suffit toujours :
 * en développement, le layout est recalculé à chaque requête. */
export async function presentUiArt(): Promise<string[]> {
    const files = [...new Set(UI_ART_SLOTS.flatMap(([, list]) => list))];
    const found = await Promise.all(
        files.map((file) =>
            access(path.join(process.cwd(), "art", `${file}.webp`)).then(
                () => file,
                () => null
            )
        )
    );
    return found.filter((file): file is string => file !== null);
}
