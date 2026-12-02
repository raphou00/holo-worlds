"use client";

/* Remplace src/i18n/navigation.ts dans la version web autonome (build.mjs).
 * La page publiée tourne dans un cadre où l'adresse ne peut pas changer de
 * chemin (« /play ») : la vue vit en mémoire, et se reflète dans le hash
 * (#play, #map…) pour qu'un rechargement retombe sur la même vue. */
import {
    useSyncExternalStore,
    type AnchorHTMLAttributes,
    type MouseEvent,
} from "react";

const fromHash = () => {
    try {
        const h = window.location.hash.replace(/^#/, "");
        return /^[a-z]+$/.test(h) ? `/${h}` : "/";
    } catch {
        return "/";
    }
};

let path = typeof window === "undefined" ? "/" : fromHash();
const subs = new Set<() => void>();
const go = (to: string) => {
    path = to.replace(/\/+$/, "") || "/";
    try {
        const name = path.slice(1);
        history.replaceState(null, "", name ? `#${name}` : " ");
    } catch {
        /* le cadre peut refuser : la vue reste en mémoire */
    }
    subs.forEach((f) => f());
    window.scrollTo(0, 0);
};

export const usePathname = () =>
    useSyncExternalStore(
        (f) => {
            subs.add(f);
            return () => subs.delete(f);
        },
        () => path,
        () => "/"
    );

export const useRouter = () => ({
    push: go,
    replace: go,
    back: () => go("/"),
    refresh: () => {},
    prefetch: () => {},
});

export function Link({
    href,
    onClick,
    prefetch: _p,
    ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    prefetch?: boolean;
}) {
    return (
        <a
            {...rest}
            href={href === "/" ? "#" : `#${href.replace(/^\/|\/$/g, "")}`}
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                onClick?.(e);
                if (e.defaultPrevented) return;
                e.preventDefault();
                go(href);
            }}
        />
    );
}

export const redirect = go;
export const getPathname = ({ href }: { href: string }) => href;
