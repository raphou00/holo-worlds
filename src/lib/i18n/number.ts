/* Les nombres du site, dans toutes les langues : séparateur de milliers « ' »
   (1'000, 25'000), à la façon suisse.

   Pourquoi pas celui de chaque langue : le même solde s'écrivait 1 000 en
   français, 1,000 en anglais et 1.000 en allemand. La virgule anglaise se lit
   comme une décimale pour un francophone ou un germanophone (et le point
   allemand pour un anglophone) : « 1,000 jetons » ressemble à un jeton. Le
   « ' » ne se confond avec aucune décimale, il tient sur une ligne sans
   espace insécable, et il est déjà l'usage en Suisse. La virgule ou le point
   DÉCIMAL restent ceux de la langue (12,5 en français, 12.5 en anglais).

   Module sans dépendance, utilisable aussi bien côté serveur que dans
   l'appli React. */

const cache = new Map<string, Intl.NumberFormat>();

/** Un nombre écrit avec les réglages de `locale` ("fr-FR", "en-US"…), sauf le
    séparateur de milliers, toujours « ' ». */
export function formatNumber(
    n: number,
    locale: string,
    options: Intl.NumberFormatOptions = {}
): string {
    const key = `${locale}|${JSON.stringify(options)}`;
    let f = cache.get(key);
    if (!f) {
        f = new Intl.NumberFormat(locale, options);
        cache.set(key, f);
    }
    return f
        .formatToParts(n)
        .map((p) => (p.type === "group" ? "'" : p.value))
        .join("");
}
