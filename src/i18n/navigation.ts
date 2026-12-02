import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/* `Link`, `useRouter`… de next-intl : ils gardent la langue en cours. */
export const { Link, redirect, usePathname, useRouter, getPathname } =
    createNavigation(routing);
