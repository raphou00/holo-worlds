"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

/* Les comptes à rebours de l'appli (lobby, boîte gratuite, cadeau du jour,
   missions, page des boîtes). */

/** L'heure, rafraîchie chaque seconde : les comptes à rebours. */
export function useNow(every = 1000) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const id = window.setInterval(() => setNow(Date.now()), every);
        return () => window.clearInterval(id);
    }, [every]);
    return now;
}

/** « 3 h 12 min », « 4 min 05 s ». */
export function useDuration() {
    const t = useTranslations("app.time");
    return (ms: number) => {
        const s = Math.max(0, Math.ceil(ms / 1000));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        if (h > 0) return t("hm", { h, m });
        if (m > 0) return t("ms", { m, s: String(sec).padStart(2, "0") });
        return t("s", { s: sec });
    };
}
