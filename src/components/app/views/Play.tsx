"use client";

import { useRouter } from "@/i18n/navigation";
import Cascade from "../Cascade";

/* Holo Worlds : la partie de Cascade, sur sa propre page (/play). Le
 * lobby (l'accueil) ne fait que donner envie et y mener par « Jouer » ; ici,
 * rien d'autre que le plateau, et la musique de partie (App.tsx). */
export default function Play() {
    const router = useRouter();
    return (
        <div className="play-view">
            <Cascade autoStart onHome={() => router.push("/")} />
        </div>
    );
}
