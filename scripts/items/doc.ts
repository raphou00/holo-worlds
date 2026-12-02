/* Écrit docs/ITEMS.md : tous les objets de Holo Worlds au même endroit (nom, valeur, rareté, boîtes et chances,
   image, description pour la générer). Rien n'y est tapé à la main : le document se refait depuis le code
   (src/lib/game/content/boxes.js, messages/game.*.json, content/kids-items.json sur Holo Worlds) avec `bun run items:doc`, et
   tests/items.test.js vérifie qu'il est à jour. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import B from "../../src/lib/game/boxes.js";
import { ITEM_ART, ITEM_CONTENT } from "../../src/lib/game/content/boxes.js";

const ROOT = join(__dirname, "..", "..");
const read = (p: string) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

const money = (c: number) => (c / 100).toFixed(2);
const pct = (x: number) =>
    `${x < 0.1 ? x.toFixed(3) : x < 1 ? x.toFixed(2) : x.toFixed(1)} %`;
const RARITY: Record<string, string> = {
    c: "commun",
    u: "peu commun",
    r: "rare",
    e: "épique",
    l: "légendaire",
};
const cell = (s: string) => s.replace(/\|/g, "\\|");

export const render = (): string => {
    const fr = read("messages/game.fr.json").content;
    const en = read("messages/game.en.json").content;
    const art = read(ITEM_CONTENT) as {
        template: string;
        negative: string;
        items: { id: string; scene: string; redo?: boolean }[];
    };
    const scene = Object.fromEntries(art.items.map((i) => [i.id, i.scene]));
    const redo = new Set(art.items.filter((i) => i.redo).map((i) => i.id));
    const status = (id: string) =>
        redo.has(id)
            ? "à refaire"
            : existsSync(join(ROOT, "art", ITEM_ART, `${id}.webp`))
              ? "✓"
              : "à générer";
    const count = (s: string) =>
        B.ITEMS.filter((it: { id: string }) => status(it.id) === s).length;

    const out: string[] = [];
    const w = (s = "") => out.push(s);
    w("# Les objets de Holo Worlds");
    w();
    w(
        "Ce document est généré : ne pas l'éditer à la main. Après un changement d'objet, de valeur, de boîte ou de description, lancer `bun run items:doc` (`tests/items.test.js` échoue s'il n'est pas à jour)."
    );
    w();
    w("## Où vit chaque chose");
    w();
    w("| Quoi | Où |");
    w("| --- | --- |");
    w(
        "| Valeur (centimes), série, boîtes et chances | `src/lib/game/content/boxes.js` |"
    );
    w(
        "| Nom en français, anglais, allemand | `messages/game.fr.json`, `game.en.json`, `game.de.json` (`content.items.<id>`) |"
    );
    w(
        "| Description pour générer l'image, gabarit du prompt | `${ITEM_CONTENT}` |"
    );
    w("| Image | `art/${ITEM_ART}/<id>.webp` (512 × 512, fond transparent) |");
    w(
        "| Rareté | calculée depuis la valeur : moins de 1.- commun, dès 1.- peu commun, 10.- rare, 100.- épique, 500.- légendaire |"
    );
    w();
    w(
        `${B.ITEMS.length} objets en ${B.SERIES.length} séries, ${B.BOXES.length} boîtes. Chaque boîte rend en moyenne ${Math.round(B.RETURN_RATE * 100)} % de son prix ; à l'ouverture, la lumière suit la valeur de l'objet comparée au prix de la boîte.`
    );
    w();
    w("## Les boîtes");
    w();
    w("| Boîte | Prix | Objets | Valeur moyenne | Plus que le prix |");
    w("| --- | ---: | ---: | ---: | ---: |");
    for (const b of B.BOXES) {
        w(
            `| ${fr.boxes[b.id]} (\`${b.id}\`) | ${b.shop ? money(b.price) : "offerte"} | ${b.pool.length} | ${money(B.boxValue(b.id))} | ${b.shop ? pct(B.winChance(b.id)) : "–"} |`
        );
    }
    w();
    w("## Générer les images");
    w();
    w(
        `**${count("à générer")} à générer, ${count("à refaire")} à refaire** (déjà dessinées dans un ancien style), ${count("✓")} faites.`
    );
    w();
    w(
        "Sur le PC, avec ComfyUI : `python scripts/art/generate.py` génère 3 variantes de chaque objet sans image ou à refaire, `--dry-run` affiche les prompts, `--pick <id>=<n>` garde une variante, la détoure (fond vert) et l'écrit dans `art/${ITEM_ART}/<id>.webp`. Le prompt de chaque objet est le gabarit ci-dessous, `{scene}` remplacé par sa description. Un objet sans image s'affiche avec un dessin de secours aux couleurs de sa rareté."
    );
    w();
    w("```");
    w(art.template);
    w("```");
    w();
    w(`Négatif : \`${art.negative}\``);
    w();
    w("## Les objets, série par série");
    for (const s of B.SERIES) {
        w();
        w(`### ${fr.series[s.id]} (\`${s.id}\`)`);
        w();
        w(
            "| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |"
        );
        w("| --- | --- | --- | ---: | --- | --- | :---: | --- |");
        for (const { id } of s.items) {
            const it = B.ITEM_BY_ID[id];
            const boxes = B.BOXES_OF[id]
                .map(
                    (b: string) =>
                        `${b === "wood" ? "Départ" : fr.boxes[b].replace(/^Boîte /, "")} ${pct(B.itemChance(b, id))}`
                )
                .join(", ");
            const img = status(id);
            w(
                `| \`${id}\` | ${cell(fr.items[id])} | ${cell(en.items[id])} | ${money(it.value)} | ${RARITY[it.rarity]} | ${boxes} | ${img} | ${cell(scene[id] ?? "")} |`
            );
        }
    }
    w();
    return out.join("\n");
};

if (require.main === module) {
    writeFileSync(join(ROOT, "docs/ITEMS.md"), render());
    console.log("docs/ITEMS.md écrit.");
}
