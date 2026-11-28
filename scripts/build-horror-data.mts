/**
 * Build the horror-film canon for Dailies.
 *
 * Pulls every film tagged genre = "horror film" on Wikidata that also has an
 * English Wikipedia article, then writes a static JSON asset the site serves.
 * Wikidata is CC0 and needs no key, so the site itself stays fully static —
 * no runtime network, no API key, no rate limit.
 *
 * Two phases, because one fat query times out on WDQS:
 *   1. a light "spine" per 5-year band  -> id, title, year, imdb, wiki
 *   2. batched VALUES enrichment        -> directors, countries, genres
 *
 *   node scripts/build-horror-data.mts            # use the on-disk cache
 *   node scripts/build-horror-data.mts --refresh  # re-query Wikidata
 *
 * Output: public/horror-films.json
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

interface Film {
  id: string;
  title: string;
  year: number;
  directors: string[];
  countries: string[];
  genres: string[];
  imdb?: string;
  wiki?: string;
}

interface Binding {
  type: string;
  value: string;
}

type Row = Record<string, Binding>;

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const CACHE = resolve(HERE, ".cache/horror-films.json");
const OUT = resolve(ROOT, "public/horror-films.json");
const ENDPOINT = "https://query.wikidata.org/sparql";
const USER_AGENT =
  "dailies-build/1.0 (+https://github.com/aster/playground/dailies; aster@aster.hn)";

/** Wikidata QID for the "horror film" genre (wdt:P136). */
const GENRE_HORROR_FILM = "Q200092";
const ENRICH_BATCH = 300;

/**
 * Notable films tagged only with a specific subgenre (e.g. "supernatural
 * horror film") rather than the generic "horror film", so the main query
 * misses them. Pulled directly so the curated pool can include them.
 */
const EXTRA_IDS = [
  "Q506403", // The Lost Boys (1987)
  "Q190908", // Seven / Se7en (1995)
  "Q531328", // Ring / Ringu (1998)
  "Q216006", // Pan's Labyrinth (2006)
  "Q45394", // The Cabin in the Woods (2012)
  "Q116470610", // Longlegs (2024)
  "Q72909", // They Live (1988)
  "Q63969255", // Last Night in Soho (2021)
  "Q739046", // Les Diaboliques (1955)
  "Q106554940", // Watcher (2022)
];

/**
 * Horror genres that are NOT subclasses of "horror film" on Wikidata, so a
 * P279* walk misses them. Films tagged only with these (e.g. Return of the
 * Living Dead = "zombie film" + "comedy horror") are still horror.
 */
const HORROR_GENRES = [
  "Q224700", // comedy horror
  "Q3072049", // zombie film
  "Q1747837", // zombie comedy
  "Q1342372", // monster film
  "Q2137852", // vampire film
  "Q31888058", // ghost film
  "Q5258881", // werewolf film
  "Q1332055", // giallo
  "Q909586", // splatter film
  "Q3272147", // found footage film
  "Q1723850", // cannibal film
  "Q18355406", // satanic film
  "Q102260466", // body horror film
  "Q118141790", // folk horror
  "Q104902646", // folk horror film
];

/** 5-year bands from 1920 to 2030, so no single request approaches the WDQS timeout. */
const BANDS: Array<[number, number]> = [];
for (let y = 1920; y <= 2030; y += 5) BANDS.push([y, y + 4]);

const QID = /^Q\d+$/;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function spineQuery(from: number, to: number, genres: string[]): string {
  // The label is optional on purpose: some notable films (The Shining, The
  // Thing, Eraserhead...) have a Wikipedia sitelink but no English rdfs:label,
  // and requiring one silently drops them. Fall back to the sitelink slug.
  const values = genres.map((q) => `wd:${q}`).join(" ");
  return `SELECT ?film ?label ?year ?imdb ?wiki WHERE {
  ?film wdt:P136 ?g; wdt:P577 ?date.
  VALUES ?g { ${values} }
  BIND(YEAR(?date) AS ?year)
  FILTER(?year >= ${from} && ?year <= ${to})
  ?wiki schema:about ?film; schema:isPartOf <https://en.wikipedia.org/>.
  OPTIONAL { ?film wdt:P345 ?imdb. }
  OPTIONAL { ?film rdfs:label ?label. FILTER(LANG(?label) = "en") }
}`;
}

/** "horror film" + every Wikidata subclass of it + the non-subclass horror genres. */
async function horrorGenreIds(): Promise<string[]> {
  const rows = await sparql(`SELECT DISTINCT ?g WHERE { ?g wdt:P279* wd:${GENRE_HORROR_FILM}. }`);
  const subclasses = rows.map((r) => (r.g ? qidOf(r.g.value) : undefined)).filter(Boolean) as string[];
  return [...new Set([GENRE_HORROR_FILM, ...HORROR_GENRES, ...subclasses])];
}

/** Derive a display title from an English Wikipedia URL, stripping disambiguators. */
function titleFromSlug(wiki: string): string {
  const slug = decodeURIComponent(wiki.split("/wiki/")[1] ?? "");
  return slug
    .replace(/_/g, " ")
    .replace(/ \((?:\d{4} )?film\)$/, "")
    .replace(/ \(\d{4}\)$/, "")
    .trim();
}

function enrichQuery(ids: string[]): string {
  const values = ids.map((q) => `wd:${q}`).join(" ");
  return `SELECT ?film ?directorLabel ?countryLabel ?genreLabel WHERE {
  VALUES ?film { ${values} }
  OPTIONAL { ?film wdt:P57 ?director. ?director rdfs:label ?directorLabel. FILTER(LANG(?directorLabel) = "en") }
  OPTIONAL { ?film wdt:P495 ?country. ?country rdfs:label ?countryLabel. FILTER(LANG(?countryLabel) = "en") }
  OPTIONAL { ?film wdt:P136 ?genre. ?genre rdfs:label ?genreLabel. FILTER(LANG(?genreLabel) = "en") }
}`;
}

function byIdsQuery(ids: string[]): string {
  const values = ids.map((q) => `wd:${q}`).join(" ");
  return `SELECT ?film ?label ?year ?imdb ?wiki WHERE {
  VALUES ?film { ${values} }
  OPTIONAL { ?film wdt:P577 ?d. BIND(YEAR(?d) AS ?year) }
  OPTIONAL { ?film wdt:P345 ?imdb. }
  OPTIONAL { ?film rdfs:label ?label. FILTER(LANG(?label) = "en") }
  OPTIONAL { ?wiki schema:about ?film; schema:isPartOf <https://en.wikipedia.org/>. }
}`;
}

async function sparql(query: string, attempt = 1): Promise<Row[]> {
  const url = `${ENDPOINT}?format=json&query=${encodeURIComponent(query)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 50_000);
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/sparql-results+json", "User-Agent": USER_AGENT },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { results: { bindings: Row[] } };
    return data.results.bindings;
  } catch (err) {
    if (attempt < 4) {
      const wait = attempt * 2500;
      console.warn(`    ${String(err)} — retry ${attempt + 1}/4 in ${wait}ms`);
      await sleep(wait);
      return sparql(query, attempt + 1);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function qidOf(uri: string): string | undefined {
  return uri.match(/\/entity\/(Q\d+)$/)?.[1];
}

function buildSpine(rows: Row[]): Map<string, Film> {
  const map = new Map<string, Film>();
  for (const row of rows) {
    const id = row.film ? qidOf(row.film.value) : undefined;
    const wiki = row.wiki?.value;
    const title = row.label?.value ?? (wiki ? titleFromSlug(wiki) : undefined);
    const year = row.year ? Number(row.year.value) : NaN;
    if (!id || !title || !wiki || !Number.isFinite(year) || QID.test(title)) continue;
    const existing = map.get(id);
    if (!existing) {
      map.set(id, {
        id,
        title,
        year,
        directors: [],
        countries: [],
        genres: [],
        imdb: row.imdb?.value,
        wiki,
      });
    } else if (year < existing.year) {
      existing.year = year; // earliest release/premiere date wins
    }
  }
  return map;
}

function applyEnrichment(films: Map<string, Film>, rows: Row[]): void {
  for (const row of rows) {
    const id = row.film ? qidOf(row.film.value) : undefined;
    if (!id) continue;
    const f = films.get(id);
    if (!f) continue;
    const add = (list: string[], v?: string) => {
      if (v && !list.includes(v)) list.push(v);
    };
    add(f.directors, row.directorLabel?.value);
    add(f.countries, row.countryLabel?.value);
    add(f.genres, row.genreLabel?.value);
  }
}

async function fetchFresh(): Promise<Film[]> {
  console.log("Resolving horror genres…");
  const genres = await horrorGenreIds();
  console.log(`  ${genres.length} genre ids (horror film + subclasses + whitelist)`);

  console.log("Phase 1/2 — spine by 5-year band");
  const spineRows: Row[] = [];
  const failed: string[] = [];
  for (const [from, to] of BANDS) {
    process.stdout.write(`  ${from}-${to} … `);
    try {
      const rows = await sparql(spineQuery(from, to, genres));
      console.log(`${rows.length}`);
      spineRows.push(...rows);
    } catch (err) {
      console.log("FAILED");
      failed.push(`${from}-${to}`);
      console.warn(`    ${String(err)}`);
    }
    await sleep(500);
  }
  if (failed.length) console.warn(`  ! bands that failed (partial data): ${failed.join(", ")}`);

  const films = buildSpine(spineRows);

  console.log(`Phase 2/2 — enriching ${films.size} films`);
  const ids = [...films.keys()];
  for (let i = 0; i < ids.length; i += ENRICH_BATCH) {
    const batch = ids.slice(i, i + ENRICH_BATCH);
    process.stdout.write(`  ${i + batch.length}/${ids.length} … `);
    try {
      applyEnrichment(films, await sparql(enrichQuery(batch)));
      console.log("ok");
    } catch (err) {
      console.log("skipped");
      console.warn(`    ${String(err)}`);
    }
    await sleep(500);
  }

  return [...films.values()].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
}

async function loadFilms(refresh: boolean): Promise<Film[]> {
  if (!refresh) {
    try {
      const cached = JSON.parse(await readFile(CACHE, "utf8")) as unknown;
      if (Array.isArray(cached) && cached.length) {
        console.log(`Using cache of ${cached.length} films. Pass --refresh to re-query Wikidata.`);
        return cached as Film[];
      }
    } catch {
      /* no cache yet */
    }
  }
  return fetchFresh();
}

/** Ensure the extra (subgenre-only) films are present, fetching any that are missing. */
async function ensureExtras(films: Film[]): Promise<Film[]> {
  const have = new Set(films.map((f) => f.id));
  const missing = EXTRA_IDS.filter((id) => !have.has(id));
  if (!missing.length) return films;
  console.log(`Adding ${missing.length} extra film(s) not tagged "horror film": ${missing.join(", ")}`);
  const extras = buildSpine(await sparql(byIdsQuery(missing)));
  try {
    applyEnrichment(extras, await sparql(enrichQuery([...extras.keys()])));
  } catch (err) {
    console.warn(`  enrichment skipped: ${String(err)}`);
  }
  return [...films, ...[...extras.values()].filter((f) => !have.has(f.id))];
}

function histogram(films: Film[]): void {
  const decades = new Map<number, number>();
  for (const f of films) {
    const d = Math.floor(f.year / 10) * 10;
    decades.set(d, (decades.get(d) ?? 0) + 1);
  }
  console.log("\nFilms by decade:");
  for (const [d, n] of [...decades.entries()].sort((a, b) => a[0] - b[0])) {
    console.log(`  ${d}s  ${String(n).padStart(4)}  ${"█".repeat(Math.round(n / 25))}`);
  }
  const genres = new Map<string, number>();
  for (const f of films) for (const g of f.genres) genres.set(g, (genres.get(g) ?? 0) + 1);
  console.log("\nTop genre tags:");
  for (const [g, n] of [...genres.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)) {
    console.log(`  ${String(n).padStart(4)}  ${g}`);
  }
}

const refresh = process.argv.includes("--refresh");
console.log(refresh ? "Refreshing horror-film canon from Wikidata…" : "Building horror-film canon…");
let films = await loadFilms(refresh);
films = await ensureExtras(films);
films.sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
const payload = {
  source: "Wikidata (https://www.wikidata.org)",
  license: "CC0-1.0",
  endpoint: ENDPOINT,
  genre: GENRE_HORROR_FILM,
  generatedAt: new Date().toISOString(),
  count: films.length,
  films,
};
await mkdir(dirname(CACHE), { recursive: true });
await writeFile(CACHE, JSON.stringify(films));
await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(payload) + "\n");
console.log(`\nWrote ${films.length} films -> ${OUT}`);
histogram(films);
console.log("\nSamples:");
for (const f of films.slice(0, 4)) {
  console.log(`  ${f.year}  ${f.title} — ${f.directors.join(", ") || "?"} [${f.id}]`);
}
