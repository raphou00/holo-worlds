"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Coin, Icon } from "../icons";
import { useFormat } from "../context";
import { localHistory } from "../local";

/* L'historique : chaque ouverture, chaque achat, chaque récompense, avec le
 * solde après coup. Les libellés sont des clés jointes par « · », traduites
 * morceau par morceau (src/lib/game-server/boxes.ts). Les lignes d'avant la
 * refonte (le casino) gardent leur montant, sans leur libellé d'origine. */

type Entry = {
    roundId: string;
    kind: "bet" | "credit" | "purchase";
    game: string;
    stake: number;
    payout: number;
    net: number;
    balanceAfter: number;
    label?: string;
    createdAt: string;
};

const NAMESPACES = ["content.", "ledger."];

export default function History() {
    const t = useTranslations("app.history");
    const tr = useTranslations();
    const { m, date } = useFormat();
    const [entries, setEntries] = useState<Entry[] | null>(null);
    const [cursor, setCursor] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);

    const more = async (from: string | null) => {
        setBusy(true);
        try {
            // L'historique est gardé avec la partie (local.ts).
            const out = localHistory(from);
            setEntries((l) => [...(from ? (l ?? []) : []), ...out.entries]);
            setCursor(out.cursor);
        } catch {
            setFailed(true);
            setEntries((l) => l ?? []);
        }
        setBusy(false);
    };
    useEffect(() => {
        // La première page arrive du serveur, après coup.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void more(null);
    }, []);

    const label = (e: Entry) => {
        const parts = (e.label ?? "")
            .split(" · ")
            .map((p) => p.trim())
            .filter(Boolean)
            .map((p) =>
                NAMESPACES.some((ns) => p.startsWith(ns))
                    ? tr.has(p)
                        ? tr(p)
                        : null
                    : /^[a-z]+\./.test(p)
                      ? null
                      : p
            )
            .filter((p): p is string => !!p);
        return parts.length ? parts.join(" · ") : t("legacy");
    };

    return (
        <div className="page narrow">
            <Link href="/profile" className="back-link">
                <Icon name="back" size={18} />
                {t("back")}
            </Link>
            <h1>{t("title")}</h1>
            <p className="muted">{t("lead")}</p>
            {entries === null ? (
                <p className="muted">{t("loading")}</p>
            ) : entries.length ? (
                <ul className="list card history">
                    {entries.map((e) => {
                        const net = e.payout - e.stake;
                        return (
                            <li key={e.roundId} className="list-row">
                                <span className="grow">
                                    <b>{label(e)}</b>
                                    <span className="muted small">
                                        {date(e.createdAt)}
                                    </span>
                                </span>
                                <span className="history-amount">
                                    {net ? (
                                        <b className={net > 0 ? "is-good" : ""}>
                                            {net > 0 ? "+" : "−"}
                                            {m(Math.abs(net))}
                                        </b>
                                    ) : null}
                                    <span className="muted small">
                                        <Coin size={12} />{" "}
                                        {m(Math.floor(e.balanceAfter))}
                                    </span>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="muted">{failed ? t("failed") : t("none")}</p>
            )}
            {cursor ? (
                <button
                    type="button"
                    className="btn wide"
                    disabled={busy}
                    onClick={() => more(cursor)}
                >
                    {t("more")}
                </button>
            ) : null}
        </div>
    );
}
