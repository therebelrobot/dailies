# Dailies

Two daily guessing games sharing one engine, one look, and one daily puzzle clock. Built as a static site and deployed to Cloudflare Pages.

- **🖖 Exobiology** — a daily Star Trek lifeform scan. Guess any Trek entity and converge on today's specimen across five attributes.
- **🔪 Who Dies?** — a daily horror scene. Five characters, one survivor. Guess who dies first.

Both games reset at **midnight UTC**. Every visitor sees the same puzzle for the same calendar day, with no backend and no accounts.

## How the daily puzzle works

There is no server picking a puzzle. The "today's answer" is derived deterministically from the current UTC day:

- `src/engine/daily.ts` computes a `dayIndex` — whole days since an epoch of `2024-01-01 UTC`.
- `pickFor(list, day, salt)` seeds a small PRNG (`mulberry32`, in `src/engine/rng.ts`) with the day and a per-game salt, then indexes into the game's data list. It also avoids repeating yesterday's pick, so short lists (like the 24 Who Dies scenes) still rotate.
- `puzzleNumber()` is `dayIndex + 1`, shown in the header and on share cards.

Because the seed is the dated index, the site can be fully static: the client computes the same answer everyone else does.

## Games

### Exobiology
Scan the daily lifeform in **6 attempts**. Each guess is scored by attribute overlap:

| Attribute | Match |
| --- | --- |
| Species | exact |
| Affiliation | exact |
| Quadrant | exact |
| Era | overlap ratio (shared ÷ union of series codes) |
| Trait | exact |

Weighted score: Species 35, Affiliation 25, Quadrant 15, Era up to 15, Trait 10. An exact hit is 100%; otherwise the score is capped at 99. Data: **48 Trek entities** in `src/data/exobiology.ts`.

### Who Dies?
Five characters, one survivor, **6 guesses**. Each guess reveals that character's fate — `Dies 1st` through `Dies 4th`, or `🌿 Survives`. Naming the **first to die** wins. Wrong guesses narrow it down: the fifth character's fate is deduced from the other four. Data: **24 hand-written scenes** in `src/data/whodies.ts`, each with exactly five characters, an `order` of four victims, and an epilogue.

## Project layout

```
src/
  main.ts             entry point — routes on location.pathname
  landing.ts          home page listing both games
  style.css           all styling (CSS custom properties, per-game themes)
  engine/
    daily.ts          day index, puzzle number, countdown, deterministic pick
    rng.ts            mulberry32 PRNG + FNV-style string hash
    games.ts          the GAMES registry (id, title, emoji, tagline, path)
    shell.ts          shared DOM helpers: el(), header, modals, toast, clipboard
    state.ts          per-day guess state, persisted to localStorage
    stats.ts          per-game stats (played, wins, streak, best, distribution)
    autocomplete.ts   keyboard-navigable guess input
  games/
    shared.ts         stats modal, help modal, end card — used by both games
    exobiology.ts     Exobiology game logic
    whodies.ts        Who Dies? game logic
  data/
    exobiology.ts     Trek entity database
    whodies.ts        horror scene database
public/
  _redirects          Cloudflare Pages SPA fallback (/* -> /index.html 200)
```

Routing is a single `if/else` on `location.pathname` in `src/main.ts`, backed by the `_redirects` fallback so deep links like `/exobiology` work on a static host.

## Running it

Requires Node (26 or current LTS) and npm.

```sh
npm install
npm run dev        # Vite dev server with HMR
npm run build      # tsc typecheck, then vite build -> dist/
npm run preview    # serve the production build locally
```

The build runs `tsc` first, so type errors fail the build. `tsconfig.json` is strict and includes `noUnusedLocals` / `noUnusedParameters`.

## Deploying

Static output in `dist/`, deployed to Cloudflare Pages via Wrangler (`wrangler.jsonc` sets `pages_build_output_dir: "dist"`):

```sh
npm run deploy     # npm run build && wrangler pages deploy dist
```

First-time project creation:

```sh
npx wrangler pages project create dailies
```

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
