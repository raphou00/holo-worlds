# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Next.js 16 has breaking changes** (APIs, conventions, file structure) compared to older versions: read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. (`agentRules: false` in `next.config.ts` stops `next dev` from creating an `AGENTS.md` at the root.)

**Holo Worlds** (branch `free-holocrate`; the game was called Holocrate, hence the branch name, then Holo Fruits until 1 December 2026, when the 20 worlds made a fruit name wrong; `rename.ts` copies old `holocrate:*` and `holofruits:*` localStorage entries to `holoworlds:*`; the Capacitor id became `app.holoworlds.game`) is a mobile puzzle and collection game with **no server and no accounts**: the game is saved on the device and played by pure rules in the browser. Play the fruit game: levels with an XP goal in 15 moves. XP is the only currency; nothing is sold. Since 4 December 2026 the chests, collection, shop, missions and bottom dock are **hidden, not deleted** (`SHOW_DOCK` and `HIDDEN` in `App.tsx`; see « Masqué » in `docs/HOLOWORLDS.md`): the only screens are the lobby (level, world, « Jouer », daily challenge), the game, the level map (`/map`, `views/Map.tsx`) and the profile (avatar button). **Worlds** (`WORLDS`, `worldOf(n)` in `content/cascade.js`): every 10 levels (20 before 4 December 2026) the six board items change, one world per collection series (all 20, then loop); the three rarest items of the series are that world's three bonuses (`specials`: basket / dragon / gold roles); rules only see the kind 0..5. **Daily challenge** (`createDaily`, `startDaily`, `dailyInfo`, action `daily-start`): same board and same falling items for everyone on a date (rand seeded by date + move number), so every try replays the same challenge; tries are unlimited since 3 December 2026 and the day keeps the best score and medals (`prog.daily`: `score`, `stars`, `tries`), 15 moves, score only (`reason: "daily"`), medals in `starsAt`. The site with accounts, a player market and test crypto was removed from this branch on 1 December 2026 and lives on `main`; older versions are kept on branches `pounwin-save-1`, `pounwin-save-2`, `pounwin-save-3` and tag `boites-v1` (never delete those). What the game is, its tuning and the decisions taken: `docs/HOLOWORLDS.md`. What is left to do: `docs/TODO.md`. Everything user-facing (UI text, comments, commit messages, docs) is written in **French**; keep it that way.

## Commands

```bash
bun run dev                           # http://localhost:3000 (phone on the same Wi-Fi: http://<mac-ip>:3000)
bun run test                          # vitest run (tests/*.test.js)
bunx vitest run tests/boxes.test.js   # one file
bun run type-check                    # tsc --noEmit
bun run lint                          # eslint (flat config)
bun run fmt:check                     # prettier (4 spaces, double quotes, trailing commas es5)
bun run items:doc                     # regenerate docs/ITEMS.md (tests fail if it's stale)
bun run app:build                     # mobile app: static export in out/, synced to android/ and ios/ (docs/APP.md)
bun run web:build                     # site web (Vercel, vercel.json) : le même export statique dans out/, sans Capacitor
bun run app:shots                     # store screenshots from out/ (CHROMIUM_PATH to use an installed Chromium)
bun scripts/cascade/mesure.mjs        # three bots play the fruit game: XP, win rate per level
```

No `.env`, no database, no Docker: `bun install` then `bun run dev`. The only builds are the mobile app and the same static export for the web (`web:build`, deployed on Vercel as plain static files: a plain `next build` would serve no images, the art route only answers in development).

## Architecture

### Rules (`src/lib/game/`, framework-free)

Plain JS, pure functions; ESLint forbids importing `react`, `next`, `@/app/*`, `@/components/*` there. Time (`now`) and randomness (`rand(n)`) are injected.

- `boxes.js` (**hidden feature**, still used for the profile and old saves): chests (called boxes in code): pile, open, buy, exchange duplicates, free box timer, daily calendar, missions, collector level, series, `attention()`. Money is **integer centimes** (2000 = 20 coins shown). Each box has its **own item pool** with odds in 1/100000; rarity derives from value (`RARITY_FLOOR`), the opening light from value vs box price (`tierOf`). The draw is honest by rule: exactly the displayed odds, never dependent on what the player owns (so no pity timer). Tested in `tests/boxes.test.js` (92 % ± 1 % return per box).
- `content/boxes.js`: the 10 boxes by price, named after their drawing (`wood`, `toy`, `candy`, `gift`, `ocean`, `space`, `star`, `magic`, `gold`, `holo`; `BOX_ALIASES` maps the old ids of older saves), 248 items in 20 series (`content/kids-items.json`, images `art/kids/<id>.webp`), rewards (`CALENDAR`, `MISSIONS`, `LEVEL_BOXES`…).
- `cascade.js` + `content/cascade.js`: the fruit game (called Cascade in code), a 7 × 6 swap board with 6 fruits (`SYMBOLS`, images `art/kids/`). Groups of **4+** touching fruits merge and give **XP** (`POINTS`: per fruit, extra per fruit beyond four, chain multiplier). Each **level** (`LEVELS`, `level(n)`, endless) has a **goal** (`GOALS`, `game.goal = { kind, type }`, `game.target`, `game.done`, `progress()`): earn XP, merge N fruits of one kind, break N crates or open N cages, in **15 moves**: reached → `reason: "won"`, 1 to 3 **stars** (`STARS`: one for winning, two more by XP thresholds `game.starsAt`; each move left adds XP, step `left`), next level, one more bulb on the first win; out of moves → `reason: "moves"`, replay at once (no lives, no waiting). Stars are kept per level in `prog.cz.stars`; a reached level can be replayed (`cascade-start` with `level`). Big groups leave a **bonus** (`SPECIALS`) in place of the moved tile, triggered by merging next to it: basket (`C.PANIER`, group of 5, blasts the 8 cells around), dragon fruit (`C.DRAGON`, 6, removes every fruit of the merged kind), golden apple (`C.POMME`, 7, also drops on its own). Merged cells light up (3 levels); a triggered **golden apple starts the bonus** (`payBonus()`, step `bonus`): every lit cell pays XP by its level (`BONUS.xp`), then all lights go out. No key, no coins, no items in a game. Obstacles: **cages** (`game.cage`) and **wooden crates** (`C.CAISSE`), freed by a merge next to them. **Hints** cost a bulb (`BULBS`, action `cascade-hint`); progress is `prog.cz = { level, bulbs, stars }`. A board with no possible swap is shuffled. `swap()` returns the `steps` the screen replays (`swap`, `link`, `boom`, `fall`, `extra`, `bonus`, `left`, `shuffle`, `end`). Tune only in `content/cascade.js` and re-measure with `scripts/cascade/mesure.mjs` (three bots: XP in 15 moves, win rate and stars per level). Tests `tests/cascade.test.js`.
- `season.js` + `content/season.js`: the season album. Six-week seasons from `EPOCH`, 20 featured items found when they come out of a box or a Cascade prize during the season, a box at 5 / 10 / 15 / 20, and the joker (8 duplicates fill one missing slot). State `prog.season`.
- `engine.ts`: `play(state, action)` applies one action to `{ balance, prog }` and returns the result and a history line; `view(state)` computes everything the UI shows. Tests `tests/engine.test.js`.

Refilling lives, win streak, second chance, season pass, weekend events (1 December 2026), then the ice tide, joker, bomb and lightning bolt (3 December 2026), then the key, coins and item powers inside a game (4 December 2026) were tried and removed; levels with a goal came back on 3 December 2026 **without lives or waiting**: see « Essayé puis retiré » in `docs/HOLOWORLDS.md` before bringing anything like them back.

### App (`src/components/app/`, `src/app/`)

- `src/app/layout.tsx` embeds the texts of the three languages and mounts `AppShell.tsx`, which picks the language on the device (`locale.ts`: profile choice, else the phone, else English) and mounts `App`. One `page.tsx` per view (`/`, `/play`, `/boxes`, `/collection`, `/shop`, `/profile`, `/history`, `/odds`), each returning `null`: `App.tsx` picks the view from the pathname, so changing tab reloads nothing.
- `local.ts`: the save (`holoworlds:save` in localStorage: balance, progress, name, avatar, 300 history lines), `exportSave` / `importSave` for the profile backup code. `api.ts`: `getState` / `play` over it; a rule refusal becomes an `ApiError` whose message is the text key (`api.x`, translated by `useApiText`). `context.tsx`: `useApp()` (`state`, `act`, `toast`, `openBox`…), `useFormat()` (`n`, `m(cents)`, `pct`, `date`).
- Views in `views/`: `Home` (logo, level, total stars, « Jouer »), `Play` + `Cascade.tsx` (« Niveau N » centred, goal bar as wide as the frame, moves left and stars as small plates under it, dragon-fruit beams, holographic bonuses via `.cz-holo`; no scroll while playing; « Quitter le jeu » is in the settings sheet, `Settings.tsx`), `Profile` (name and avatar, language, sound, backup; reached by the avatar, with a home button in the top bar). Hidden but kept: `Boxes`, `Collection` (+ `SeasonAlbum.tsx`), `Shop`, `History`, `Odds`, `Opening`, `Today.tsx`, `BoxModel.tsx`, the `Dock`. `sound.ts` plays CC0 music and effects (`art/audio/`, credits in `CREDITS.md`).
- Styles: `src/styles/base.css`, `app.css` (the base, with leftovers of removed screens) then `royaume.css` (the « Royaume doré » look). Decor images are optional slots (`uiArtSlots.ts`, `src/lib/ui-art.ts`): a missing file falls back to CSS. Per world: `--art-play-<world>` behind the board (Cascade.tsx sets `--art-play-world`) and `--art-map-<world>` behind its path on the map, files `art/worlds/play-<world>.webp` / `map-<world>.webp`, prompts in `IMAGES-MONDES.md` (`content/worlds-art.json`).
- Images live in `art/` (outside `public/`), referenced with `art("kids/x.webp")`. In dev the route `src/app/art/[...path]/route.ts` serves them; the app build copies `art/` to `out/art`. Generated on the user's PC with ComfyUI (`scripts/art/generate.py --content content/<file>.json`, `docs/CASCADE-ART.md`).

### Mobile app (`docs/APP.md`)

`bun run app:build` (`scripts/app/build.mjs`) sets `HOLOWORLDS_APP=1`: `next.config.ts` switches to a static export (`out/`, `trailingSlash`) with `pageExtensions: ["tsx"]`, which leaves the dev-only art route (a `.ts`) out; then `bunx cap sync` copies `out/` into the committed Capacitor projects `android/` and `ios/` (`capacitor.config.ts`, provisional `appId`). `native.ts`: Android back button, a no-op in a browser, never tried on a real device (`NativeReminders.tsx`, the free-box reminder, is no longer mounted). `track.ts`: game events with no sink until a tool registers with `onTrack()`. Images still to generate: `IMAGES-A-GENERER.md` at the root. Store material: `docs/STORE.md`, `docs/PROMO.md`, `docs/TEST.md`, screenshots by `bun run app:shots` into `store/`.

### Languages (next-intl)

French (reference), English (default), German. No user-facing text is hardcoded: app texts in `messages/<lang>.json` (`shell`, `app`), item / box / series names, rule refusals (`api`) and history labels (`ledger`) in `messages/game.<lang>.json`. All three languages keep identical keys. `tests/i18n.test.js` checks keys, variables, ICU parsing, keys used in the rules, and that no accented letter appears in `src/` outside comments. URLs have no locale prefix.

## Conventions

- Git: this game lives on `free-holocrate`; commit there. Never push without being asked.
- Package manager: **Bun** (`bun install`, `bun add`, `bunx`); `bun run test` (vitest), never `bun test`.
- Prettier: 4-space indent; some older `tests/*.test.js` use 2 spaces, match the file.
- Comments explain _why_, in French, often at length.
- Tuning lives in `src/lib/game/content/`, not in the rules; after changing Cascade's tuning, measure with `scripts/cascade/mesure.mjs`.
