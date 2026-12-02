"use client";

import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import B from "@/lib/game/boxes.js";
import ItemArt from "./ItemArt";
import { Coin } from "./icons";
import { useApp, useFormat } from "./context";
import { Modal } from "./ui";
import { RARITY_ORDER } from "./rarity";

/* Les chances d'une boîte : ses objets, rangés par rareté, chacun avec sa
   chance propre et sa valeur. Tout ce qu'il faut pour savoir ce qu'on achète. */
export default function OddsSheet({
    box,
    onClose,
}: {
    box: string;
    onClose: () => void;
}) {
    const t = useTranslations("app.shop");
    const tc = useTranslations("content");
    const { state } = useApp();
    const { pct, m } = useFormat();
    const b = B.BOX_BY_ID[box];
    /* La valeur moyenne d'une ouverture, à côté du prix : dite franchement,
       elle est sous le prix (92 %, voir content/boxes.js). */
    const avg = B.boxValue(box);
    const pool = b.pool.map((p) => ({ ...B.ITEM_BY_ID[p.item], odds: p.odds }));
    return (
        <Modal onClose={onClose} label={tc(`boxes.${box}`)}>
            <div
                className="odds-sheet"
                style={{ "--hue": b.hue } as CSSProperties}
            >
                <h2>{tc(`boxes.${box}`)}</h2>
                <p className="muted small">{t("oddsLead")}</p>
                <div className="odds-value">
                    <span>
                        <span className="muted small">{t("avgValue")}</span>
                        <b>
                            <Coin size={16} />
                            {m(avg)}
                        </b>
                    </span>
                    <span>
                        <span className="muted small">{t("price")}</span>
                        <b>
                            <Coin size={16} />
                            {m(b.price)}
                        </b>
                    </span>
                </div>
                <p className="muted small">
                    {t("valueLead", {
                        rate: pct(B.RETURN_RATE * 100),
                        pct: pct(B.winChance(box)),
                    })}
                </p>
                {RARITY_ORDER.filter((r) =>
                    pool.some((it) => it.rarity === r)
                ).map((r) => (
                    <section key={r} className={`odds-group r-${r}`}>
                        <div className="odds-head">
                            <span className={`rarity-tag r-${r}`}>
                                {tc(`rarity.${r}`)}
                            </span>
                            <b>{pct(B.rarityChance(box, r))}</b>
                        </div>
                        <ul className="odds-items">
                            {pool
                                .filter((it) => it.rarity === r)
                                .map((it) => {
                                    const owned =
                                        (state.prog.inv[it.id] || 0) > 0;
                                    return (
                                        <li
                                            key={it.id}
                                            className={
                                                owned ? "" : "is-missing"
                                            }
                                        >
                                            <ItemArt
                                                id={it.id}
                                                rarity={r}
                                                hidden={!owned}
                                                size={40}
                                            />
                                            <span>
                                                {owned
                                                    ? tc(`items.${it.id}`)
                                                    : t("unknownItem")}
                                            </span>
                                            <small>
                                                {pct(
                                                    (it.odds / B.ODDS_BASIS) *
                                                        100
                                                )}
                                            </small>
                                            <small className="odds-item-value">
                                                <Coin size={12} />
                                                {m(it.value)}
                                            </small>
                                        </li>
                                    );
                                })}
                        </ul>
                    </section>
                ))}
            </div>
        </Modal>
    );
}
