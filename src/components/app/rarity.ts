/* Les couleurs des raretés, les seules couleurs vives de l'interface avec
 * celles des boîtes. Gardées égales aux variables --r-* de src/styles/app.css
 * (les dessins en ont besoin en JavaScript : confettis, lumière). */
export const RARITY_COLOR: Record<string, string> = {
    c: "#A9B1C0",
    u: "#45D68E",
    r: "#4F9DFF",
    e: "#B56DFF",
    l: "#FFBE3B",
};

export const RARITY_ORDER = ["c", "u", "r", "e", "l"] as const;
export const rankOf = (r: string) =>
    Math.max(0, RARITY_ORDER.indexOf(r as "c"));
