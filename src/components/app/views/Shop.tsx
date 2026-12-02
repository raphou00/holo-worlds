"use client";

import { useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import B from "@/lib/game/boxes.js";
import BoxModel from "../BoxModel";
import { Coin, Icon } from "../icons";
import { useApp, useFormat } from "../context";
import OddsSheet from "../OddsSheet";
import { RARITY_ORDER } from "../rarity";
import { sfx, vibrate } from "../sound";

/* La boutique : les boîtes à acheter, en grand sur fond blanc, de 2.- à
 * 150.-. Les chances de chaque objet sont affichées en entier, avant l'achat :
 * ce sont exactement celles du tirage (src/lib/game/content/boxes.js). */

export default function Shop() {
    const t = useTranslations("app.shop");
    const tc = useTranslations("content");
    const { state, act, toast, openBox, reduced } = useApp();
    const { m } = useFormat();
    const [busy, setBusy] = useState<string | null>(null);
    const [odds, setOdds] = useState<string | null>(null);

    /* Deux façons d'acheter : la mettre dans sa pile (le prix), ou l'ouvrir
       tout de suite (« Ouvrir maintenant ») : la boîte achetée part aussitôt
       à l'ouverture, sans passer par la pile. Plus d'achat par cinq. */
    const buy = async (box: string, open: boolean) => {
        setBusy(`${box}:${open ? "open" : "buy"}`);
        const r = await act<{ box: string; count: number; cost: number }>({
            action: "buy",
            box,
            count: 1,
        });
        setBusy(null);
        if (!r) return;
        // Le son de la monnaie, qu'on garde la caisse ou qu'on l'ouvre.
        sfx.buy();
        if (open) {
            openBox(box);
            return;
        }
        vibrate([8, 40, 12]);
        toast(
            t("bought", { count: r.count, box: tc(`boxes.${r.box}`) }),
            "good"
        );
    };

    return (
        <div className="page shop">
            <header className="page-head">
                <h1>{t("title")}</h1>
                <p className="muted">{t("lead")}</p>
            </header>

            <div className="shop-grid">
                {B.BOXES.filter((b) => b.shop).map((b) => {
                    const have = state.prog.pile.filter(
                        (x) => x === b.id
                    ).length;
                    return (
                        <article
                            key={b.id}
                            className="shop-card"
                            style={{ "--hue": b.hue } as CSSProperties}
                        >
                            <div className="shop-art">
                                <div className="shop-halo" aria-hidden="true" />
                                <BoxModel box={b.id} spin={!reduced} />
                            </div>
                            <div className="shop-body">
                                <h2>{tc(`boxes.${b.id}`)}</h2>
                                <p className="muted small shop-line">
                                    {t(`line.${b.id}`)}
                                </p>
                                <div className="odds-bar" aria-hidden="true">
                                    {RARITY_ORDER.map((r) => (
                                        <i
                                            key={r}
                                            className={`r-${r}`}
                                            style={{
                                                flexGrow: B.rarityChance(
                                                    b.id,
                                                    r
                                                ),
                                            }}
                                        />
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    className="link-btn small"
                                    onClick={() => {
                                        sfx.tap();
                                        setOdds(b.id);
                                    }}
                                >
                                    {t("seeOdds")}
                                </button>
                                {/* Ouvrir est l'action principale, et elle
                                    montre son prix : « Ouvrir maintenant »
                                    seul faisait croire à une boîte gratuite.
                                    L'achat pour plus tard (dans la pile)
                                    devient un lien discret dessous. */}
                                <div className="shop-buy">
                                    <button
                                        type="button"
                                        className="btn primary shop-open"
                                        disabled={
                                            state.coins < b.price || !!busy
                                        }
                                        onClick={() => buy(b.id, true)}
                                    >
                                        <span>{t("open")}</span>
                                        <span className="shop-price">
                                            <Coin size={17} />
                                            {m(b.price)}
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        className="link-btn small shop-later"
                                        disabled={
                                            state.coins < b.price || !!busy
                                        }
                                        onClick={() => buy(b.id, false)}
                                    >
                                        {t("later")}
                                    </button>
                                </div>
                                {have ? (
                                    <button
                                        type="button"
                                        className="link-btn small shop-have"
                                        onClick={() => openBox(b.id)}
                                    >
                                        {t("have", { count: have })}
                                    </button>
                                ) : null}
                            </div>
                        </article>
                    );
                })}
            </div>

            <section className="earn">
                <h2 className="section-title">{t("earn.title")}</h2>
                <ul className="group earn-list">
                    {(
                        [
                            "daily",
                            "missions",
                            "exchange",
                            "series",
                            "level",
                        ] as const
                    ).map((k) => (
                        <li key={k} className="row-item">
                            <span className="row-icon">
                                <Icon
                                    name={
                                        k === "daily"
                                            ? "gift"
                                            : k === "missions"
                                              ? "target"
                                              : k === "exchange"
                                                ? "swap"
                                                : k === "series"
                                                  ? "grid"
                                                  : "star"
                                    }
                                    size={20}
                                />
                            </span>
                            <span className="row-text">{t(`earn.${k}`)}</span>
                        </li>
                    ))}
                </ul>
                <p className="muted small">
                    {t("fine")}{" "}
                    <Link href="/odds" onClick={() => sfx.tap()}>
                        {t("allOdds")}
                    </Link>
                </p>
            </section>

            {odds ? (
                <OddsSheet box={odds} onClose={() => setOdds(null)} />
            ) : null}
        </div>
    );
}
