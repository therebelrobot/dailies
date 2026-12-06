# Dailies

Two daily guessing games sharing one engine and one daily puzzle clock, each with its own look. Built as a static site and deployed to Cloudflare Pages.

- **🖖 Exobiology** — a daily Star Trek lifeform scan. Guess any Trek entity and converge on today's specimen across five attributes.
- **🎬 Cinephobia** — a daily horror-film scan. Guess any film and converge on today's pick across five genre traits.

Both games reset at **midnight ET** (America/New_York, DST-aware). Every visitor sees the same puzzle for the same calendar day, with no backend and no accounts.

## How the daily puzzle works

There is no server picking a puzzle. The "today's answer" is derived deterministically from the current calendar day in the daily timezone:

- `src/engine/daily.ts` computes a `dayIndex` — whole days since an epoch of `2024-01-01` in the daily zone, using `Intl` to resolve the ET offset (including DST).
- `pickFor(list, day, salt)` seeds a small PRNG (`mulberry32`, in `src/engine/rng.ts`) with the day and a per-game salt, then indexes into the game's data list. It also avoids repeating yesterday's pick, so short lists still rotate.
- `puzzleNumber()` is `dayIndex + 1`, shown in the header and on share cards.

Because the seed is the dated index, the site can be fully static: the client computes the same answer everyone else does.

## Games

### Exobiology
Scan the daily lifeform in **10 attempts**. Each guess is scored by attribute overlap:

| Attribute | Match |
| --- | --- |
| Species | exact |
| Affiliation | exact |
| Quadrant | exact |
| Era | overlap ratio (shared ÷ union of series codes) |
| Trait | exact |

Weighted score: Species 35, Affiliation 25, Quadrant 15, Era up to 15, Trait 10. An exact hit is 100%; otherwise the score is capped at 99. Data: **247 Trek entities** in `src/data/exobiology.ts`, spanning every series (TOS, TAS, DIS, SNW, TNG, DS9, VOY, ENT, PIC, LD, PRO) and the films. The Kelvin timeline is not treated separately: those appearances carry the same `FILM` era as the 1979–2002 films, and a character has one entry regardless of timeline.

Every entity carries a **Memory Alpha** link (see `memoryAlphaUrl`), surfaced on each guess, in the autocomplete hints, and on the end card — so the game doubles as a study tool for the canon behind each clue.

### Cinephobia
Every day hides one horror film. Guess any film and each guess is scored by how close its **genre DNA** is to the answer across five traits:

| Trait | Match |
| --- | --- |
| Subgenre | exact · 🟨 a neighbour in the taxonomy |
| Threat (antagonists) | exact list match · 🟨 any shared or neighbouring threat |
| Setting | exact · 🟨 a neighbour |
| Locations | exact (identical country lists) · 🟨 any shared country |
| Decade | exact · 🟨 one decade away |

Weighted score: Subgenre 30, Threat 25, Setting 20, Locations 15, Decade 10. An exact hit is 100%; otherwise capped at 99. Guessing a *related* value — a slasher film when the answer is a giallo, a house when the answer is a cabin — lights the chip 🟨 rather than ⬛, so the game scores your sense of the genre rather than just right/wrong. Data: **838 films** in the generated `src/data/horrorGenres.ts` — 501 hand-curated plus 337 derived from the submitted film list. Curated films carry a hand-assigned subgenre, threats and setting; derived films use reviewed values from Wikipedia and Wikidata and are marked `derived: true`. A film can carry several threats — *I Am Legend* is both zombie and vampire, *Cult of Chucky* is human plus a possessed object — and the Threat chip matches lists, not single values. All films link to Wikipedia and IMDb, so the game doubles as a genre primer.

**Locations** are the countries where the film was shot, shown as a comma-separated list. Wikidata (`P915` → `P17`) covers 397 films; a further 318 were researched from film pages with a source URL on each row, for **715/838 (85%)**. The remaining 123 show `Unknown` and score black; see [dailies#11](https://github.com/therebelrobot/dailies/issues/11).

### How the pool is chosen

The curated core was built **one film per release month**, so the daily draw always lands somewhere sensible:

- **Modern coverage (2000–2026)** was picked month by month from a Wikidata sweep of every horror and horror-comedy release, ranked by an **acclaim-first blend** — Rotten Tomatoes / Metacritic score (55%), Wikipedia notability (22%) and worldwide box office (18%). Box office alone would have flattened the list to wide releases and buried films like *The Witch* and *Talk to Me*; acclaim alone let in total obscurities. The blend keeps both.
- **Pre-2000** is a hand-curated historical set (138 films), weighted toward the canon.
- Months with no qualifying release were **dropped**, and months whose top pick was not actually horror (a crime thriller, a superhero film) were **pivoted to real horror**.
- Every curated row is hand-written — subgenre, threat, setting and a one-line blurb — because those four fields decide how the game scores and cannot be inferred reliably from structured data.
- The submitted film list (`submitted-films.json`, 512 films) is represented in full: films already in the pool are reused, and the remaining 337 get derived taxonomy from Wikipedia extracts and genre metadata. Re-run `npm run data` after changing that file.

The playable pool is curated plus library-derived; the wider **~9,400-film canon** it draws from comes from Wikidata (see [Horror-film data](#horror-film-data)).

## Practice mode

Every game has a **🎲 Practice** tab beside **★ Today's Edition**. It deals a random specimen (or film) so you can keep playing — and keep learning — as long as you like, then chains straight into the next one from the end card.

Practice rounds are held in memory only: they are **never written to `localStorage`** and never touch your streak or guess distribution. **★ Today's Edition** returns to the day's real puzzle, restoring its progress.

## Missing-title submissions

The reusable submission desk in `src/submissions.ts` appears on the landing page and on each game page. It routes visitors to the GitHub issue that collects suggestions:

- **Missing horror movies:** [dailies issue #1](https://github.com/therebelrobot/dailies/issues/1) — include an IMDb link.
- **Missing Star Trek characters:** [dailies issue #2](https://github.com/therebelrobot/dailies/issues/2) — include a Memory Alpha link.

The issues remain the source of truth; the site provides the entry point and explains how the nightly digest works.

At **00:05 UTC**, [`.github/workflows/submission-digest.yml`](.github/workflows/submission-digest.yml) collects comments created during the previous UTC day from both issues. If an issue received submissions, the workflow posts a dated digest back to that same issue, preserving each original comment and linking to its source. Bot comments and prior digest comments are excluded, and a hidden date marker makes reruns idempotent. Empty issues receive no digest.

The workflow can also run manually with an explicit UTC date (`YYYY-MM-DD`) for replaying a missed night.

## Look and feel

The site is styled as a **newsstand zine** — a daily broadsheet the reader plays rather than a generic dark app. It lives entirely in CSS custom properties in `src/style.css`, so the whole look (and both editions) can be retuned in one place.

- **Two editions.** `data-mode="day"` (default, cream paper) and `data-mode="night"` (dark newsprint). The choice is stored in `localStorage` under `dailies.mode` and applied to `<html>`; an inline script in `index.html` sets it before first paint so there is no flash. Toggle it with the 🌙/☀️ button in the running head.
- **Two skins.** Each game carries a `skin` in `GAMES`: Exobiology is a warm sci-fi **fanzine** (tomato/gold), Cinephobia a **pulp horror rag** (blood red, grey newsprint stock, a typewriter voice for its standfirst). Accents are driven by `data-theme`.
- **Mechanics as stamps.** Each guess is a row of rubber **stamps** — `● exact`, `◐ close`, `○ nothing`. State is carried by **colour, glyph and text together**, never colour alone. A ten-hole **punch-card** tracks attempts and a **convergence** meter shows how close the best guess is.
- **Typography** is self-hosted (no CDN): Anton (display), Fraunces (serif), Space Mono (mono), Special Elite (the horror rag's typewriter), under `public/fonts/`.
- Motion is minimal and disabled under `prefers-reduced-motion`.

The emoji share grid (`shareText()` in each game) is unchanged by the redesign.

## Project layout

```
src/
  main.ts             entry point — routes on location.pathname
  landing.ts          home page listing all games
  submissions.ts      reusable movie / Star Trek submission desk
  style.css           all styling — the "Newsstand Zine" design system (see below)
  engine/
    daily.ts          day index, puzzle number, countdown, deterministic pick
    rng.ts            mulberry32 PRNG + FNV-style string hash
    games.ts          the GAMES registry (id, title, emoji, tagline, path, skin)
    shell.ts          shared DOM helpers: el(), header, modals, toast, clipboard
    mode.ts           day/night edition, persisted to localStorage
    state.ts          per-day guess state, persisted to localStorage
    stats.ts          per-game stats (played, wins, streak, best, distribution)
    autocomplete.ts   keyboard-navigable guess input
  games/
    shared.ts         stats modal, help modal, end card — used by the games
    exobiology.ts     Exobiology game logic
    genrescan.ts      Cinephobia game logic
  data/
    exobiology.ts     Trek entity database
    horrorGenres.ts   GENERATED curated horror-film taxonomy (game data)
scripts/
    build-horror-data.mts      pull the horror-film canon from Wikidata
    build-horror-taxonomy.mts  merge the curated taxonomy with the canon
    submission-digest.mts      pure date/filter/format helpers for submission digests
    submission-digest.test.mts executable checks for the digest logic
    build-submission-digest.mts GitHub API collector + comment publisher
    horror-taxonomy.json       hand-curated films — edit this, then `npm run data`
    horror-taxonomy-extra.json further curated films (merged with the above)
public/
  horror-films.json   GENERATED horror-film canon, served statically
  _redirects          Cloudflare Pages SPA fallback (/* -> /index.html 200)
```

Routing is a single `if/else` on `location.pathname` in `src/main.ts`, backed by the `_redirects` fallback so deep links like `/exobiology` work on a static host.

## Running it

Requires Node (26 or current LTS) and npm.

```sh
npm install
npm run dev        # Vite dev server with HMR
npm run data       # refresh the horror-film canon + regenerate the Cinephobia data
npm run test:submissions # test the nightly submission digest logic
npm run build      # tsc typecheck, then vite build -> dist/
npm run preview    # serve the production build locally
```

The build runs `tsc` first, so type errors fail the build. `tsconfig.json` is strict and includes `noUnusedLocals` / `noUnusedParameters`.

## Deploying

The site is a static build (`dist/`) published to **Cloudflare Pages** at **https://dailies.aster.hn**.

**Automatic (the normal path).** Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): `npm ci` → `npm run build` (which runs `tsc`, so a type error blocks the deploy) → `wrangler pages deploy dist --branch=main`. Production is whatever `main` says; there is no manual step.

The workflow needs two repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | a Cloudflare API token with **Account → Cloudflare Pages → Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | `f589ff11e481ad03b9663e1b1c360c6f` |

**Manual (fallback).** For a one-off deploy from a local checkout:

```sh
npm run deploy     # npm run build && wrangler pages deploy dist
```

The Pages project is `dailies` (subdomain `dailies-25k.pages.dev`), with `main` as its production branch. The custom domain `dailies.aster.hn` is attached to it and resolves via a DNS `CNAME dailies → dailies-25k.pages.dev` (proxied) in the `aster.hn` zone — managed from the Cloudflare dashboard, not the API token above.

## Adding a game

The engine is game-agnostic; a new game is mostly data plus a renderer:

1. Add the game's data and types under `src/data/`.
2. Add an entry to `GAMES` in `src/engine/games.ts` (id, title, emoji, tagline, path).
3. Write `src/games/<id>.ts` exporting a `render<Name>(root)` function that reuses `renderHeader`, `createAutocomplete`, `renderEndCard`, `loadState`/`saveState`, and `loadStats`/`recordResult`.
4. Add a branch for the new path in `src/main.ts`.

Stats and per-day progress are keyed by game id, so a new game gets its own isolated records automatically.

## Notes

- All state lives in `localStorage` (`dailies.stats`, `dailies.state.<gameId>.<day>`). There is no backend, tracking, or network call at runtime.
- `shareText()` in each game produces the emoji result grid copied by the **Share result** button.

## Horror-film data

Cinephobia's canon is built **offline** and shipped as a static file, so the site makes no runtime network call.

- `scripts/build-horror-data.mts` queries [Wikidata](https://www.wikidata.org) (CC0, no key) for every film tagged with *horror film* or any of its **subgenres** (plus a whitelist of horror genres that aren't subclasses — zombie film, slasher, monster, vampire, ghost, comedy horror, giallo, found footage, cannibal, splatter, body, folk) that also has an English Wikipedia article — title, year, director, country, and IMDb/Wikipedia links — and writes `public/horror-films.json`.
- `scripts/build-horror-data.mts` also pulls filming countries (`P915` → `P17`) from Wikidata into the canon.
- `scripts/build-horror-taxonomy.mts` merges the hand-curated `scripts/horror-taxonomy.json` + `horror-taxonomy-extra.json` (subgenre, threat, setting, blurb) with that canon, deriving filming locations and decade from sourced data, then appends derived rows for the submitted film list via `scripts/submitted-films.mts`. It emits `src/data/horrorGenres.ts` (keyed by `Title (Year)` so remakes coexist). Unmatched curated rows are reported, never dropped silently.
- `location-overrides.json` adds filming countries researched from film pages; `taxonomy-overrides.json` holds the reviewed values for derived rows. Both are merged by `scripts/build-horror-taxonomy.mts`, which records the source URLs on each generated row. `location-research.md` and `taxonomy-review.md` document the passes and their caveats.
- `npm run data` runs both generators. Wikidata is queried in small bites (5-year bands for the spine, 300-film `VALUES` batches for enrichment) because a single fat query times out. `node scripts/verify-locations.mts` and `node scripts/verify-taxonomy.mts` check the two data fixes without re-querying.

The playable pool is deliberately curated — Wikidata's subgenre tagging is too uneven to score on directly — while the full canon is the seed for future games and a browsable lexicon.

### What v1 leaves open

- Resolved: [dailies#7](https://github.com/therebelrobot/dailies/issues/7) — 715/838 films now have a filming country, 318 of them sourced from film pages.
- Resolved: [dailies#8](https://github.com/therebelrobot/dailies/issues/8) — all 337 submitted-film rows now have reviewed, sourced taxonomy; 11 documentaries/anthologies with no coherent setting stay playable in practice but are excluded from daily answers.
- Open: [dailies#11](https://github.com/therebelrobot/dailies/issues/11) — 123 films still show `Unknown` on the Locations chip; labelled `left-undone`.
