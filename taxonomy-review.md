# Taxonomy review — dailies#8

## Scope and method

All 337 rows in `derived-review.json` were reviewed against a real synopsis and rewritten into `taxonomy-overrides.json`.

- 312 rows had a Wikipedia article URL in the worklist. The Wikipedia MediaWiki API (`prop=extracts`, `exintro=1`, `explaintext=1`, `redirects=1`) supplied intro extracts in batches of 20 titles. Where an intro carried only production or release facts, the article's Plot/Premise section was fetched individually.
- 25 rows had no Wikipedia URL. Synopses came from Rotten Tomatoes (`rottentomatoes.com/m/...`), Tribute Movies, and Wikipedia articles that mention the film even when it has no article of its own (for example, *Curse of the Blair Witch* is documented in *The Blair Witch Project*, and the *Horror in the High Desert* sequels in the series article).
- The 207 entries written under the earlier single-`antagonist` schema were re-reviewed against the synopses already collected, and every applicable threat was recorded in the new `antagonists` array rather than simply wrapping the old value.

Blurbs are one line, at most 170 characters, taken from a clean sentence of the source synopsis where possible or written as a short original summary grounded in it. Formulaic leads and disambiguation-page text were removed. Subgenre remains single-valued; `antagonists` is an array.

## Counts

- Rows reviewed: **337 / 337**
- Entries in `taxonomy-overrides.json`: **337** (one per worklist key, in worklist order)
- Entries with `changed: true`: **337** — every original blurb was a generated/formulaic line and was replaced
- Entries with more than one antagonist: **64**
- Entries with `antagonists: ["unknown"]`: **27**
- Entries whose `sources` include the new `object` antagonist value: **24**
- Settings still `unknown`: **11**

### Settings still unknown (11)

- A Cursed Man (2024) — documentary travelling between California, New Orleans, India and Mexico
- Beyond the Sky (2018) — no single setting identified in the synopsis
- Doc of Chucky (2024) — documentary about the franchise
- In Search of Darkness (2019), Part II (2020), 1990-1994 (2024), 1995-1999 (2025), Part III (2022) — documentary series
- Scream, Queen! My Nightmare on Elm Street (2019) — documentary
- Unknown Dimension: The Story of Paranormal Activity (2021) — documentary
- V/H/S/85 (2023) — anthology of five segments with different settings

All 11 are documentaries or anthologies without one coherent location; the value is used only after checking the source.

## Multi-antagonist films found (64)

The multi-value model was applied wherever the synopsis named more than one threat. Representative cases:

- I Am Legend (2007) — `zombie, vampire`
- Cult of Chucky (2017) / Bride of Chucky (1998) / Child's Play 2–3 — `human, object` (serial killer plus possessed doll)
- Annabelle (2014) — `object, demon, human` (doll, the spirit behind it, and the human cult in the opening)
- Azrael (2024) — `cult, creature` (the cult that would sacrifice her, and the Burned Ones)
- Five Nights at Freddy's (2023) — `ghost, object, human` (murdered children's spirits, animatronics, and the serial killer)
- Equinox (1970) — `object, demon, creature` (the conjuring book, the demons and the creatures released)
- Evil Dead II (1987) and The Evil Dead (1983) — `object, demon` (audio tape plus the entities it unleashes)
- Alien³ (1992) — `creature, human` (the Alien and the penal-colony inmates)
- Ironically for a franchise about a killer, the Resident Evil films are mostly `zombie, human`, reflecting both the infected and Umbrella/Wesker.
- Wrong Turn 2 (2007) — `human` only; the cannibal family is human, not a separate creature class.

The `object` value is reserved for a possessed or otherwise threatening item (doll, cursed book, audio tape, mirror, sentient car, animatronic, cursed statue), not for ordinary props or masks worn by human killers.

## Unreachable or thin sources

- IMDb was unreachable: `imdb.com/title/...` returned HTTP 202 with an empty body via both HTTP and the stealth browser, and IMDb plot summaries were also empty through the text proxy. No IMDb-only synopsis was used.
- TMDB served one overview successfully and then began returning an anti-bot verification page (HTTP 403). Only the already-fetched *The Parenting* overview is used.
- Films with a source but only a thin synopsis, noted rather than dropped:
  - **Horror in the High Desert 3: Firewatch (2024)** — the Wikipedia series article confirms the title and 2024 release but gives no plot; blurb is conservative and grounded in the series premise.
  - **In Search of Darkness: 1990-1994 (2024)** and **1995-1999 (2025)** — Rotten Tomatoes search resolved to the original 2019 documentary page; blurbs use only the franchise format and the year range in each title.
  - **Kill (2024)** — Wikipedia intro gives production and release but no plot; the blurb restates only its stated inspiration and genre.
  - **Curse of the Blair Witch (1999)** — sourced from the *Blair Witch Project* article's description of the mockumentary, not a dedicated page.
  - **Monkey's Magic Merry Go Round (2026)** and **The Jester (2023)** — Wikipedia intro is thin; Rotten Tomatoes supplied the premise.
- No row was left without an entry: every one of the 337 keys has a sourced value or, for documentaries and anthologies, a `unknown` setting/antagonist after source checking.

## Files

- `/Users/aster/playground/dailies-worktrees/issue-8-taxonomy/taxonomy-overrides.json`
- `/Users/aster/playground/dailies-worktrees/issue-8-taxonomy/taxonomy-review.md`
