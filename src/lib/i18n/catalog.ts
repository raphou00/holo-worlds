/** Les réglages régionaux des nombres et des dates, par langue du site. */
export const INTL_LOCALE: Record<string, string> = {
    fr: "fr-FR",
    en: "en-US",
    de: "de-DE",
};

/** Le nom d'une langue écrit dans cette langue même (« Deutsch », « English ») :
    c'est sous ce nom qu'un visiteur reconnaît la sienne, quelle que soit la
    langue affichée. Fourni par le navigateur (Intl), donc rien à traduire. */
export const localeName = (locale: string): string => {
    const name =
        new Intl.DisplayNames([locale], { type: "language" }).of(locale) ??
        locale;
    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
};

/** Le drapeau d'une langue (public/assets/flags/) : il signale le sélecteur de
    langue à qui ne lit pas la langue affichée. L'anglais prend celui du
    Royaume-Uni. */
export const flagSrc = (locale: string): string =>
    `/assets/flags/${locale}.svg`;
