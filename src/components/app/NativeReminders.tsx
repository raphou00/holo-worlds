"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { askReminders, clearReminders, scheduleReminders } from "./native";

/* Les rappels de l'app mobile (native.ts), branchés sur la vie de l'écran :
   programmés quand l'app passe en arrière-plan, annulés quand elle revient.
   Monté par l'appli (App.tsx) ; ne fait rien dans un
   navigateur. `games` : les parties déjà jouées, pour ne demander le droit
   de prévenir qu'après la première. */
export default function NativeReminders({ games }: { games: number }) {
    const t = useTranslations("app.notify");
    useEffect(() => {
        void askReminders(games);
    }, [games]);
    useEffect(() => {
        const texts = {
            freeTitle: t("freeTitle"),
            freeBody: t("freeBody"),
        };
        const onChange = () => {
            if (document.visibilityState === "hidden")
                void scheduleReminders(texts);
            else void clearReminders();
        };
        document.addEventListener("visibilitychange", onChange);
        return () => document.removeEventListener("visibilitychange", onChange);
    }, [t]);
    return null;
}
