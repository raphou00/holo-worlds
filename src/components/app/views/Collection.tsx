"use client";

import { useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import B from "@/lib/game/boxes.js";
import ItemArt from "../ItemArt";
import SeasonAlbum from "../SeasonAlbum";
import { BoxGlyph } from "../Box3D";
import { Coin, Icon } from "../icons";
import { useApp, useFormat } from "../context";
import { Modal } from "../ui";
import { sfx, vibrate } from "../sound";
import { art } from "@/lib/art";

/* La collection : toutes les séries, chaque objet à sa place, deux par ligne
 * sur téléphone, en grand. Ce qui manque se voit en silhouette (on sait ce
 * qu'on cherche), les doublons disent leur nombre en toutes lettres, sans
 * pastille. Un objet touché ouvre sa fiche : ses chances dans chaque boîte,
 * l'échange de ses doublons.
 * Chaque objet affiche sa valeur en pièces : ce que rapporte un doublon.
 *
 * Une série complète se réclame ici, une fois. */

type Filter = "all" | "owned" | "missing" | "dupes";

/** Ce que chaque filtre garde, selon le nombre d'exemplaires. */
const KEEP: Record<Filter, (count: number) => boolean> = {
    all: () => true,
    owned: (c) => c > 0,
    missing: (c) => c === 0,
    dupes: (c) => c > 1,
};

export default function Collection() {
    const t = useTranslations("app.collection");
    const tc = useTranslations("content");
    const { state, act, toast } = useApp();
    const { m } = useFormat();
    const inv = state.prog.inv;
    const tot = state.totals;
    const [filter, setFilter] = useState<Filter>("all");
    const [open, setOpen] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const info = Object.fromEntries(state.series.map((s) => [s.id, s]));

    const exchangeAll = async () => {
        setBusy(true);
        const r = await act<{ qty: number; coins: number }>({
            action: "exchange-all",
        });
        setBusy(false);
        if (r) {
            sfx.coins();
            vibrate(12);
            toast(
                t("exchangedAll", { count: r.qty, coins: m(r.coins) }),
                "good"
            );
        }
    };

    const claimSeries = async (id: string) => {
        const r = await act<{ coins: number; boxes: string[] }>({
            action: "series",
            id,
        });
        if (r) {
            sfx.fanfare();
            vibrate([20, 60, 30, 60, 40]);
            toast(
                t("seriesClaimed", {
                    coins: m(r.coins),
                    box: tc(`boxes.${r.boxes[0]}`),
                }),
                "good"
            );
        }
    };

    return (
        <div className="page collection">
            <header className="page-head">
                <h1>{t("title")}</h1>
                <p className="muted">
                    {t("progress", { found: tot.found, total: tot.total })}
                </p>
            </header>

            {/* L'album de saison, le but des semaines à
                venir, au-dessus de la collection de toujours. */}
            <SeasonAlbum />

            <div className="collection-bar">
                <button
                    type="button"
                    className="btn small"
                    disabled={!tot.duplicates || busy}
                    onClick={exchangeAll}
                >
                    <Icon name="swap" size={16} />
                    {tot.duplicates
                        ? t("exchangeAll", {
                              count: tot.duplicates,
                              coins: m(tot.dupValue),
                          })
                        : t("noDuplicates")}
                </button>
            </div>

            <div className="segmented" role="tablist">
                {(["all", "owned", "missing", "dupes"] as Filter[]).map((f) => (
                    <button
                        key={f}
                        type="button"
                        role="tab"
                        aria-selected={filter === f}
                        className={filter === f ? "is-on" : ""}
                        onClick={() => {
                            sfx.tap();
                            setFilter(f);
                        }}
                    >
                        {t(`filter.${f}`)}
                    </button>
                ))}
            </div>

            <div className="series-list">
                {B.SERIES.map((s) => {
                    const si = info[s.id];
                    const reward = B.seriesReward(s.id);
                    const items = s.items
                        .map((x) => B.ITEM_BY_ID[x.id])
                        .filter((it) => KEEP[filter](inv[it.id] || 0));
                    if (!items.length) return null;
                    return (
                        <section
                            key={s.id}
                            className={`series ${si.claimed ? "is-claimed" : ""} ${si.ready ? "is-ready" : ""}`}
                            style={{ "--hue": s.hue } as CSSProperties}
                        >
                            <div className="series-head">
                                {/* Le badge dessiné de la série
                                    (art/future/badge-*.webp). */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    className="series-badge"
                                    src={art(`future/badge-${s.id}.webp`)}
                                    alt=""
                                    width={40}
                                    height={40}
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                    }}
                                />
                                <h2>{tc(`series.${s.id}`)}</h2>
                                <span className="series-count">
                                    {si.found}/{si.total}
                                </span>
                            </div>
                            <ul className="items">
                                {items.map((it) => {
                                    const c = inv[it.id] || 0;
                                    return (
                                        <li key={it.id}>
                                            <button
                                                type="button"
                                                className={`tile r-${it.rarity} ${c ? "" : "is-missing"}`}
                                                onClick={() => {
                                                    sfx.tap();
                                                    setOpen(it.id);
                                                }}
                                            >
                                                <ItemArt
                                                    id={it.id}
                                                    rarity={it.rarity}
                                                    hidden={!c}
                                                />
                                                <span className="tile-name">
                                                    {c
                                                        ? tc(`items.${it.id}`)
                                                        : t("unknown")}
                                                </span>
                                                <span className="tile-meta">
                                                    {/* La rareté en badge, plus
                                                        joli à mesure qu'elle
                                                        monte (royaume.css). */}
                                                    <span
                                                        className={`rarity-tag r-${it.rarity}`}
                                                    >
                                                        {tc(
                                                            `rarity.${it.rarity}`
                                                        )}
                                                    </span>
                                                    {c > 1 ? (
                                                        <span>×{c}</span>
                                                    ) : null}
                                                </span>
                                                <span className="tile-value">
                                                    <Coin size={13} />
                                                    {m(
                                                        state.prices?.[it.id] ??
                                                            it.value
                                                    )}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                            {si.ready ? (
                                <button
                                    type="button"
                                    className="btn primary wide series-claim"
                                    onClick={() => claimSeries(s.id)}
                                >
                                    {t("claimSeries")}
                                    <span className="reward-coins">
                                        <Coin size={16} />
                                        {m(reward.coins)}
                                    </span>
                                    <BoxGlyph
                                        hue={B.BOX_BY_ID[reward.box].hue}
                                        size={22}
                                    />
                                </button>
                            ) : si.claimed ? (
                                <p className="series-done">
                                    <Icon name="check" size={16} />
                                    {t("seriesDone")}
                                </p>
                            ) : (
                                <p className="series-reward muted small">
                                    {t("seriesReward", {
                                        coins: m(reward.coins),
                                        box: tc(`boxes.${reward.box}`),
                                    })}
                                </p>
                            )}
                        </section>
                    );
                })}
                {filter !== "all" &&
                !B.ITEMS.some((it) => KEEP[filter](inv[it.id] || 0)) ? (
                    <p className="empty-note muted">{t(`empty.${filter}`)}</p>
                ) : null}
            </div>

            {open ? (
                <ItemSheet id={open} onClose={() => setOpen(null)} />
            ) : null}
        </div>
    );
}

function ItemSheet({ id, onClose }: { id: string; onClose: () => void }) {
    const t = useTranslations("app.collection.item");
    const tc = useTranslations("content");
    const { state, act, toast } = useApp();
    const { m, pct } = useFormat();
    const it = B.ITEM_BY_ID[id];
    const count = state.prog.inv[id] || 0;
    // Le cours du jour (marché) : ce que rapporte un doublon échangé.
    const value = state.prices?.[id] ?? it.value;
    /* La boîte la plus chère que l'objet dépasse : « vaut plus qu'une boîte
       Légende ». Aucune s'il vaut moins que la boîte la moins chère. */
    const beats = [...B.BOXES].reverse().find((b) => b.shop && value > b.price);
    const [busy, setBusy] = useState(false);
    const series = B.SERIES_BY_ID[it.series];

    const exchange = async (qty: number) => {
        setBusy(true);
        const r = await act<{ qty: number; coins: number }>({
            action: "exchange",
            item: id,
            qty,
        });
        setBusy(false);
        if (r) {
            sfx.coins();
            vibrate(10);
            toast(t("exchanged", { count: r.qty, coins: m(r.coins) }), "good");
        }
    };
    return (
        <Modal
            onClose={onClose}
            label={count ? tc(`items.${id}`) : t("unknown")}
        >
            <div
                className={`item-sheet r-${it.rarity}`}
                style={{ "--hue": series.hue } as CSSProperties}
            >
                <div className="item-sheet-art">
                    <ItemArt id={id} rarity={it.rarity} hidden={!count} />
                </div>
                <span className={`rarity-tag r-${it.rarity}`}>
                    {tc(`rarity.${it.rarity}`)}
                </span>
                <h2>{count ? tc(`items.${id}`) : t("unknown")}</h2>
                <p className="muted">
                    {tc(`series.${it.series}`)} ·{" "}
                    {count ? t("owned", { count }) : t("missing")}
                </p>
                <div className="item-value">
                    <span className="item-value-num">
                        <Coin size={20} />
                        {m(value)}
                    </span>
                    <span className="muted small">
                        {beats
                            ? t("valueBeats", { box: tc(`boxes.${beats.id}`) })
                            : t("valueLabel")}
                    </span>
                </div>

                <div className="chances">
                    <h3>{t("chances")}</h3>
                    {B.BOXES_OF[id]
                        .map((bid) => B.BOX_BY_ID[bid])
                        .map((b) => (
                            <div key={b.id} className="chance-row">
                                <BoxGlyph hue={b.hue} size={22} />
                                <span>{tc(`boxes.${b.id}`)}</span>
                                <b>{pct(B.itemChance(b.id, id))}</b>
                            </div>
                        ))}
                </div>

                {count > 1 ? (
                    <div className="sheet-actions">
                        <button
                            type="button"
                            className="btn"
                            disabled={busy}
                            onClick={() => exchange(1)}
                        >
                            <Icon name="swap" size={16} />
                            {t("exchangeOne")}
                            <span className="reward-coins">
                                <Coin size={15} />
                                {m(value)}
                            </span>
                        </button>
                        {count > 2 ? (
                            <button
                                type="button"
                                className="btn primary"
                                disabled={busy}
                                onClick={() => exchange(count - 1)}
                            >
                                {t("exchangeDupes", { count: count - 1 })}
                                <span className="reward-coins">
                                    <Coin size={15} />
                                    {m(value * (count - 1))}
                                </span>
                            </button>
                        ) : null}
                    </div>
                ) : null}
                {count === 1 ? (
                    <p className="muted small">{t("keepLast")}</p>
                ) : null}
            </div>
        </Modal>
    );
}
