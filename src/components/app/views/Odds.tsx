"use client";

import { useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import B from "@/lib/game/boxes.js";
import BoxModel from "../BoxModel";
import OddsSheet from "../OddsSheet";
import { Coin } from "../icons";
import { useFormat } from "../context";
import { RARITY_ORDER } from "../rarity";
import { sfx } from "../sound";

/* La page « Chances » : pour chaque boîte, la chance d'obtenir chaque
 * rareté, comme le font Clash Royale et les autres jeux à coffres. Apple
 * (règle 3.1.1 de l'App Store) et Google demandent d'afficher les chances
 * de chaque sorte d'objet avant tout achat d'une boîte au contenu
 * aléatoire. Les pièces ne s'achètent plus (30 novembre 2026), mais la page
 * reste, ouverte depuis la boutique et le profil : on sait ce qu'on ouvre.
 *
 * Les pourcentages sont calculés depuis les tables du tirage elles-mêmes
 * (B.rarityChance, src/lib/game/content/boxes.js) : ils ne peuvent pas
 * s'écarter de ce que donne une vraie ouverture. Toucher une boîte montre
 * la chance de chaque objet (OddsSheet). */

export default function Odds() {
    const t = useTranslations("app.odds");
    const tc = useTranslations("content");
    const { m, pct } = useFormat();
    const [open, setOpen] = useState<string | null>(null);

    return (
        <div className="page odds-page">
            <header className="page-head">
                <h1>{t("title")}</h1>
                <p className="muted">{t("lead")}</p>
            </header>

            <ul className="odds-list">
                {B.BOXES.map((b) => (
                    <li key={b.id}>
                        <button
                            type="button"
                            className="card odds-card"
                            style={{ "--hue": b.hue } as CSSProperties}
                            onClick={() => {
                                sfx.tap();
                                setOpen(b.id);
                            }}
                        >
                            <span className="odds-card-head">
                                <BoxModel box={b.id} size={52} />
                                <span className="odds-card-name">
                                    <b>{tc(`boxes.${b.id}`)}</b>
                                    <small>
                                        {b.shop ? (
                                            <>
                                                <Coin size={13} />
                                                {m(b.price)}
                                            </>
                                        ) : (
                                            t("notSold")
                                        )}
                                    </small>
                                </span>
                            </span>
                            <span className="odds-rows">
                                {/* Seules les raretés qu'on peut tirer :
                                    une ligne à 0 % n'apprend rien. */}
                                {RARITY_ORDER.filter((r) =>
                                    B.rarityChance(b.id, r)
                                ).map((r) => (
                                    <span key={r} className="odds-row">
                                        <i className={`dot-r r-${r}`} />
                                        <span>{tc(`rarity.${r}`)}</span>
                                        <b>{pct(B.rarityChance(b.id, r))}</b>
                                    </span>
                                ))}
                            </span>
                            <span className="odds-card-more">
                                {t("detail")}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            <p className="muted small odds-fine">{t("fine")}</p>

            {open ? (
                <OddsSheet box={open} onClose={() => setOpen(null)} />
            ) : null}
        </div>
    );
}
