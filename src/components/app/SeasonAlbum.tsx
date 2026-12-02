"use client";

import { useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import B from "@/lib/game/boxes.js";
import ItemArt from "./ItemArt";
import { useApp } from "./context";
import { Icon } from "./icons";
import { sfx, vibrate } from "./sound";
import { useNow } from "./time";
import { Modal } from "./ui";

/* L'album de saison (règles : src/lib/game/season.js) : vingt objets à
 * trouver pendant la saison, une boîte à chaque palier, et le joker, qui
 * échange des doublons contre un objet manquant.
 *
 * Sur la page Collection, une carte résume où on en est (trouvés, jours
 * restants, une pastille quand une boîte attend) ; touchée, elle ouvre
 * l'album : la grille des objets (silhouette tant qu'ils manquent), les
 * paliers et le joker. */

const DAY = 24 * 60 * 60 * 1000;

export default function SeasonAlbum() {
    const t = useTranslations("app.season");
    const tc = useTranslations("content");
    const { state, act, toast } = useApp();
    const now = useNow(60_000);
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const s = state.season;
    const days = Math.max(1, Math.ceil((s.endsAt - now) / DAY));

    const claim = async (at: number) => {
        setBusy(true);
        const r = await act<{ boxes: string[] }>({
            action: "season-claim",
            at,
        });
        setBusy(false);
        if (r) {
            sfx.fanfare();
            vibrate([20, 60, 30]);
            toast(t("claimed", { box: tc(`boxes.${r.boxes[0]}`) }), "good");
        }
    };
    const joker = async () => {
        setBusy(true);
        const r = await act<{ item: string }>({ action: "season-joker" });
        setBusy(false);
        if (r) {
            sfx.bonus();
            vibrate(15);
            toast(t("jokerDone", { item: tc(`items.${r.item}`) }), "good");
        }
    };

    return (
        <>
            <button
                type="button"
                className={`season-card ${s.ready ? "is-ready" : ""}`}
                onClick={() => {
                    sfx.tap();
                    setOpen(true);
                }}
            >
                <span className="season-card-text">
                    <b>{t("title", { n: s.id })}</b>
                    <small>{t("daysLeft", { n: days })}</small>
                </span>
                <span
                    className="season-bar"
                    style={
                        {
                            "--p": `${(s.found / s.total) * 100}%`,
                        } as CSSProperties
                    }
                >
                    <i />
                    <b>
                        {s.found}/{s.total}
                    </b>
                </span>
                {s.ready ? (
                    <span className="season-dot" aria-label={t("ready")}>
                        !
                    </span>
                ) : (
                    <Icon name="chevron" size={18} />
                )}
            </button>

            {open ? (
                <Modal
                    onClose={() => setOpen(false)}
                    label={t("title", { n: s.id })}
                >
                    <div className="season-sheet">
                        <header>
                            <h2>{t("title", { n: s.id })}</h2>
                            <p className="muted">{t("lead", { n: days })}</p>
                        </header>
                        <ul className="season-grid">
                            {s.items.map((x) => {
                                const it = B.ITEM_BY_ID[x.id];
                                return (
                                    <li
                                        key={x.id}
                                        className={`r-${it.rarity} ${x.found ? "is-found" : ""}`}
                                        title={
                                            x.found
                                                ? tc(`items.${x.id}`)
                                                : undefined
                                        }
                                    >
                                        <ItemArt
                                            id={x.id}
                                            rarity={it.rarity}
                                            hidden={!x.found}
                                        />
                                        {x.found ? (
                                            <Icon name="check" size={14} />
                                        ) : null}
                                    </li>
                                );
                            })}
                        </ul>
                        <ul className="season-tiers">
                            {s.tiers.map((tier) => (
                                <li
                                    key={tier.at}
                                    className={
                                        tier.claimed
                                            ? "is-claimed"
                                            : tier.ready
                                              ? "is-ready"
                                              : ""
                                    }
                                >
                                    <b>
                                        {Math.min(s.found, tier.at)}/{tier.at}
                                    </b>
                                    <span>{tc(`boxes.${tier.box}`)}</span>
                                    {tier.claimed ? (
                                        <Icon name="check" size={18} />
                                    ) : (
                                        <button
                                            type="button"
                                            className="btn small primary"
                                            disabled={!tier.ready || busy}
                                            onClick={() => claim(tier.at)}
                                        >
                                            {t("claim")}
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                        {s.found < s.total ? (
                            <div className="season-joker">
                                <p>
                                    <b>{t("jokerTitle")}</b>
                                    <span>
                                        {t("jokerText", {
                                            need: s.joker.need,
                                            have: s.joker.have,
                                        })}
                                    </span>
                                </p>
                                <button
                                    type="button"
                                    className="btn"
                                    disabled={!s.joker.ready || busy}
                                    onClick={joker}
                                >
                                    <Icon name="swap" size={16} />
                                    {t("joker")}
                                </button>
                            </div>
                        ) : (
                            <p className="season-full">{t("full")}</p>
                        )}
                    </div>
                </Modal>
            ) : null}
        </>
    );
}
