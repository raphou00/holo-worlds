import B from "./boxes.js";
import C from "./cascade.js";
import S from "./season.js";

/* Le moteur d'une partie, sans serveur ni base de données.
 *
 * Holo Worlds devient un jeu mobile sans compte (comme Block Blast ou
 * Royal Match) : la partie vit sur l'appareil (src/components/app/local.ts)
 * et les actions se jouent ici, avec les mêmes règles pures que le serveur
 * (boxes.js, cascade.js). Ce module ne touche à rien d'autre que l'état
 * qu'on lui donne : pas de stockage, pas de réseau, pas de React.
 *
 * `view` sert aussi au serveur (src/lib/game-server/boxes.ts), qui garde
 * son propre `playBox` pour main : là-bas, le tirage sort du flux d'équité
 * vérifiable et chaque action s'écrit en base. Ici, le hasard vient de
 * crypto.getRandomValues : il n'y a plus d'argent en jeu ni de marché entre
 * joueurs, tricher ne ferait de tort qu'au tricheur. */

export type Prog = ReturnType<typeof B.create>;

/** Ce que le moteur lit et modifie : le solde (en centimes) et la progression. */
export type Game = { balance: number; prog: Prog };

export type BoxAction =
    | { action: "claim-free" }
    | { action: "claim-daily" }
    | { action: "buy"; box: string; count?: number }
    | { action: "open"; box: string; index: number }
    | { action: "exchange"; item: string; qty?: number }
    | { action: "exchange-all" }
    | { action: "mission"; id: string }
    | { action: "series"; id: string }
    | { action: "season-claim"; at: number }
    | { action: "season-joker" }
    | { action: "cascade-start"; level?: number }
    | { action: "cascade-hint" }
    | { action: "daily-start" }
    | { action: "cascade-swap"; a: number; b: number };

/** Une ligne d'historique, comme celles du serveur (libellés en clés jointes par « · »). */
export type LedgerEntry = {
    kind: "bet" | "credit";
    game: string;
    stake: number;
    payout: number;
    label: string;
};

/** Ce que l'interface affiche : tout l'état, avec les infos calculées. */
export const view = (
    state: Game,
    now = Date.now(),
    /* Le cours de référence de chaque objet (main, marché) : ce que
       rapporte un doublon échangé à la maison. Vide sur Holo Worlds. */
    prices: Record<string, number> = {}
) => {
    const prog = B.refresh(state.prog, now) as Prog;
    return {
        coins: state.balance,
        prog,
        free: B.freeInfo(prog),
        calendar: B.calendarInfo(prog, now),
        missions: B.missionsInfo(prog, now),
        series: B.seriesInfo(prog),
        level: B.levelInfo(prog.xp),
        totals: B.collectionTotals(prog.inv, prices),
        prices,
        attention: B.attention(prog, now),
        /* Cascade : le niveau à jouer, son objectif, les ampoules. */
        cz: C.info(prog),
        /* Le défi du jour : déjà joué aujourd'hui, son score. */
        daily: C.dailyInfo(prog, now),
        /* L'album de saison : les objets à trouver, les paliers, le joker
           (src/lib/game/season.js). */
        season: S.info(prog, now),
        now,
    };
};

export type BoxView = ReturnType<typeof view>;

/** Une graine de 128 bits en hexadécimal, pour le plateau de Cascade. */
const seed = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
        b.toString(16).padStart(2, "0")
    ).join("");

const rewardLabel = (r: { coins: number; boxes: string[] }) =>
    [
        ...(r.coins ? [`+${r.coins}`] : []),
        ...r.boxes.map((b) => `content.boxes.${b}`),
    ].join(" · ");

type CascadeGame = ReturnType<typeof C.create>;
type CascadeStats = { games: number; best: number; won: number };
type WithCascade = { cascade?: CascadeGame; cascadeStats?: CascadeStats };

const credit = (game: string, payout: number, label: string): LedgerEntry => ({
    kind: "credit",
    game,
    stake: 0,
    payout,
    label,
});

/**
 * Joue une action sur `state`, modifié sur place. Renvoie le résultat (le
 * même que celui du serveur, sans preuve d'équité) et la ligne d'historique
 * à garder, s'il y en a une. Une action refusée lève une B.BoxError (clé de
 * message dans `code`, statut HTTP dans `status`) et ne doit pas être
 * enregistrée : l'appelant travaille sur une copie.
 */
export function play(
    state: Game,
    input: BoxAction,
    now = Date.now()
): { result: unknown; entry: LedgerEntry | null } {
    const s = state as never;
    switch (input.action) {
        case "cascade-start": {
            const prog = state.prog as unknown as WithCascade;
            const cur = prog.cascade;
            /* Une partie en cours : « Jouer » la reprend (l'écran ne
               redemande pas de partie). Choisir un niveau sur la carte
               l'abandonne, sans rien perdre (pas de vies) ; le même niveau
               la reprend telle quelle. */
            if (C.isGame(cur) && !cur!.over) {
                if (!Number.isInteger(input.level))
                    throw new B.BoxError("api.cascadeRunning", 409);
                if (cur!.level === input.level && !cur!.daily)
                    return { result: { started: true }, entry: null };
            }
            // Le niveau joué est celui où le joueur en est, ou un niveau déjà atteint qu'il rejoue pour ses étoiles.
            const reached = C.meta(state.prog).level;
            const wanted = Number.isInteger(input.level)
                ? input.level!
                : reached;
            if (wanted < 1 || wanted > reached)
                throw new B.BoxError("api.invalidAction");
            prog.cascade = C.create(C.seeded(seed()), wanted);
            return { result: { started: true }, entry: null };
        }
        case "daily-start": {
            // Le défi du jour : autant d'essais qu'on veut, toujours le même défi (le plateau et les chutes viennent de la date).
            C.startDaily(state.prog, now);
            return { result: { started: true }, entry: null };
        }
        case "cascade-hint": {
            // Un indice coûte une ampoule (C.hint le refuse sans ampoule ou sans échange possible).
            const prog = state.prog as unknown as WithCascade;
            return { result: C.hint(state.prog, prog.cascade), entry: null };
        }
        case "cascade-swap": {
            const prog = state.prog as unknown as WithCascade;
            const game = prog.cascade;
            const { steps } = C.swap(game, input.a, input.b, C.seeded(seed()));
            if (game!.over) {
                // Niveau suivant et ampoule offerte si l'objectif est atteint.
                C.finish(state.prog, game);
                // Une partie jouée jusqu'au bout compte pour la mission du jour.
                B.bumpMission(B.refresh(state.prog, now), "cascade");
                // `best` : la meilleure XP d'une partie ; `won` : l'XP de toutes les parties.
                const st = prog.cascadeStats ?? { games: 0, best: 0, won: 0 };
                st.games += 1;
                st.best = Math.max(st.best, game!.score);
                st.won += game!.score;
                prog.cascadeStats = st;
            }
            // Une partie ne rapporte plus ni pièces ni objets : rien à noter dans l'historique.
            return { result: { steps }, entry: null };
        }
        case "open": {
            const box = B.BOX_BY_ID[input.box];
            if (!box) throw new B.BoxError("api.unknownBox");
            const drawn = B.drawItem(box, B.cryptoRandInt);
            const result = B.open(
                s,
                { index: input.index, boxId: input.box },
                drawn,
                now
            );
            // L'album de saison regarde ce qui sort, sans rien changer au tirage.
            const album = S.note(state.prog, result.item, now);
            return {
                result: { ...result, album },
                entry: {
                    kind: "bet",
                    game: "bx",
                    stake: 0,
                    payout: 0,
                    label: `content.boxes.${input.box} · content.items.${result.item}`,
                },
            };
        }
        case "buy": {
            const result = B.buy(s, input.box, input.count ?? 1);
            return {
                result,
                entry: {
                    kind: "bet",
                    game: "bx-buy",
                    stake: result.cost,
                    payout: 0,
                    label: `ledger.boxBought · content.boxes.${input.box}`,
                },
            };
        }
        case "claim-free":
            return { result: B.claimFree(s, now), entry: null };
        case "claim-daily": {
            const result = B.claimDaily(s, now);
            return {
                result,
                entry: credit(
                    "daily",
                    result.coins,
                    `ledger.dailyReward · ${rewardLabel(result)}`
                ),
            };
        }
        case "exchange": {
            if (!B.ITEM_BY_ID[input.item])
                throw new B.BoxError("api.itemNotOwned");
            const result = B.exchange(s, input.item, input.qty ?? 1, {});
            return {
                result,
                entry: credit(
                    "exchange",
                    result.coins,
                    `ledger.itemExchanged · content.items.${input.item}`
                ),
            };
        }
        case "exchange-all": {
            const result = B.exchangeDuplicates(s, {});
            return {
                result,
                entry: credit(
                    "exchange",
                    result.coins,
                    "ledger.duplicatesExchanged"
                ),
            };
        }
        case "mission": {
            const result = B.claimMission(s, input.id, now);
            return {
                result,
                entry: credit(
                    "mission",
                    result.coins,
                    `ledger.missionReward · ${rewardLabel(result)}`
                ),
            };
        }
        case "series": {
            if (!B.SERIES_BY_ID[input.id])
                throw new B.BoxError("api.invalidAction");
            const result = B.claimSeries(s, input.id);
            return {
                result,
                entry: credit(
                    "series",
                    result.coins,
                    `ledger.seriesReward · content.series.${input.id}`
                ),
            };
        }
        case "season-claim": {
            const result = S.claim(s, input.at, now);
            return {
                result,
                entry: credit(
                    "season",
                    0,
                    `ledger.seasonReward · ${rewardLabel(result)}`
                ),
            };
        }
        case "season-joker":
            return {
                result: S.joker(s, B.cryptoRandInt, now),
                entry: null,
            };
        default:
            throw new B.BoxError("api.unknownAction");
    }
}
