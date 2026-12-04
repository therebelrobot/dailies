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
  /** Countries where the film was shot, from Wikidata P915 -> P17. */
  locations?: string[];
  /** Set once queried, so films with no P915 data are not retried every build. */
  locationsChecked?: true;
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
  "Q108739709", // Dark Harvest (2023) — reported in issue #1
  "Q68929998", // Dark Encounter (2019) — reported in issue #1
];

/**
 * Films in the submitted list that are not tagged "horror film" on
 * Wikidata (mostly the suspense shelf). Resolved by IMDb id from
 * submitted-films.json; pull them into the canon so the game can link to a source.
 */
const SUBMITTED_IDS = [
  "Q101245021", // Scream, Queen! My Nightmare on Elm Street (2019)
  "Q105429797", // Parallel (2018)
  "Q106448377", // Black Friday (2021)
  "Q1070275", // Fear (1996)
  "Q107121497", // In Search of Darkness: Part II (2020)
  "Q111547282", // Await Further Instructions (2018)
  "Q111670916", // Leave the World Behind (2023)
  "Q113135527", // Saltburn (2023)
  "Q113488690", // Love Lies Bleeding (2024)
  "Q115806052", // The Deliverance (2024)
  "Q116178605", // Self Reliance (2024)
  "Q116250318", // Femme (2023)
  "Q116257424", // Woman of the Hour (2024)
  "Q116258185", // M3GAN 2.0 (2025)
  "Q118187439", // Megaboa (2021)
  "Q120735817", // Mother Mary (2026)
  "Q1212768", // The Stepford Wives (2004)
  "Q123286192", // Horror in the High Desert 2: Minerva (2023)
  "Q123583363", // The Jester (2023)
  "Q123690382", // Presence (2025)
  "Q123861757", // Babygirl (2024)
  "Q124352605", // Honey Don't! (2025)
  "Q124416533", // No Way Up (2024)
  "Q125371155", // Another Simple Favor (2025)
  "Q125933907", // Companion (2025)
  "Q128193561", // In Search of Darkness: Part III (2022)
  "Q130396953", // A Creature Was Stirring (2023)
  "Q130899508", // Curse of the Blair Witch (1999)
  "Q131290710", // Over Your Dead Body (2026)
  "Q131549006", // Anaconda (2025)
  "Q131675170", // Bloody Axe Wound (2024)
  "Q131985708", // Touch Me (2026)
  "Q132171521", // Frogman (2024)
  "Q132202346", // Horror in the High Desert 3: Firewatch (2024)
  "Q133273688", // Primetime (2026)
  "Q134629103", // Kill (2024)
  "Q141475418", // Monkey’s Magic Merry Go Round (2026)
  "Q14920425", // Gone Girl (2014)
  "Q1740909", // Fire in the Sky (1993)
  "Q190050", // Fight Club (1999)
  "Q19824747", // Krisha (2016)
  "Q20444585", // The Handmaiden (2016)
  "Q26964660", // The Phoenix Incident (2015)
  "Q28114659", // Thoroughbreds (2018)
  "Q34414", // Rear Window (1954)
  "Q466884", // The Net (1995)
  "Q487271", // Stoker (2013)
  "Q550529", // Strange Days (1995)
  "Q58815120", // Beyond the Sky (2018)
  "Q60637469", // In Search of Darkness (2019)
  "Q60738091", // Spontaneous (2020)
  "Q62595383", // Promising Young Woman (2020)
  "Q64027971", // Escape Room: Tournament of Champions (2021)
  "Q64577333", // Sea Fever (2020)
  "Q66828798", // Synchronic (2020)
  "Q74191011", // The Craft: Legacy (2020)
  "Q7766622", // The Stone Tape (1972)
  "Q83726487", // Tremors: Shrieker Island (2020)
  "Q864930", // Bound (1996)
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

/**
 * Only country-level labels are kept for the game's Locations chip. P915 can
 * point at cities and studios; P17 gives their country, and a P915 value that
 * is itself a country falls through the COALESCE below.
 */
const COUNTRIES = new Set([
  "United States", "United States of America", "United Kingdom", "England", "Scotland",
  "Ireland", "Canada", "Mexico", "Brazil", "Argentina", "Chile", "Colombia",
  "France", "Germany", "West Germany", "Weimar Republic", "Spain", "Italy", "Portugal",
  "Belgium", "Netherlands", "Luxembourg", "Switzerland", "Austria", "Poland",
  "Czech Republic", "Czechia", "Czechoslovakia", "Slovakia", "Hungary", "Romania",
  "Bulgaria", "Croatia", "Serbia", "Slovenia", "Greece", "Turkey", "Sweden", "Norway",
  "Denmark", "Finland", "Iceland", "Russia", "Ukraine", "Belarus", "Estonia", "Latvia",
  "Lithuania", "Japan", "South Korea", "Korea", "North Korea", "China", "Taiwan",
  "Hong Kong", "Thailand", "Vietnam", "Indonesia", "Philippines", "Malaysia", "Singapore",
  "India", "Pakistan", "Bangladesh", "Australia", "New Zealand", "South Africa",
  "Egypt", "Morocco", "Tunisia", "Israel", "Jordan", "Lebanon", "Iran", "Iraq",
  "United Arab Emirates", "Qatar", "Saudi Arabia", "Nigeria", "Kenya", "Ghana",
  "Cuba", "Dominican Republic", "Puerto Rico", "Jamaica", "Greenland", "Isle of Man",
]);

const canonCountry = (label: string): string | undefined => {
  if (!COUNTRIES.has(label)) return undefined;
  return label === "United States of America" ? "United States" : label;
};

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

/** POST variant: VALUES lists over 300 films make the GET URL too long. */
async function sparqlPost(query: string, attempt = 1): Promise<Row[]> {
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/sparql-results+json",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": USER_AGENT,
      },
      body: new URLSearchParams({ format: "json", query }).toString(),
      signal: AbortSignal.timeout(50_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { results: { bindings: Row[] } };
    return data.results.bindings;
  } catch (err) {
    if (attempt < 4) {
      const wait = attempt * 2500;
      console.warn(`    ${String(err)} — retry ${attempt + 1}/4 in ${wait}ms`);
      await sleep(wait);
      return sparqlPost(query, attempt + 1);
    }
    throw err;
  }
}

/** Filming countries for a batch of films, from P915 (location) -> P17 (country). */
function locationsQuery(ids: string[]): string {
  const values = ids.map((q) => `wd:${q}`).join(" ");
  return `SELECT ?film ?placeLabel WHERE {
  VALUES ?film { ${values} }
  ?film wdt:P915 ?location.
  OPTIONAL { ?location wdt:P17 ?country. }
  BIND(COALESCE(?country, ?location) AS ?place)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;
}

async function fetchLocations(films: Film[]): Promise<void> {
  const todo = films.filter((f) => !f.locationsChecked);
  for (const f of todo) f.locationsChecked = true;
  console.log(`Phase 3/3 — filming countries for ${todo.length} films`);
  const byId = new Map(films.map((f) => [f.id, f]));
  const ids = todo.map((f) => f.id);
  for (let i = 0; i < ids.length; i += 300) {
    const batch = ids.slice(i, i + 300);
    process.stdout.write(`  ${i + batch.length}/${ids.length} … `);
    try {
      const rows = await sparqlPost(locationsQuery(batch));
      for (const row of rows) {
        const id = row.film ? qidOf(row.film.value) : undefined;
        const film = id ? byId.get(id) : undefined;
        const country = row.placeLabel ? canonCountry(row.placeLabel.value) : undefined;
        if (!film || !country) continue;
        (film.locations ??= []).push(country);
        film.locations = [...new Set(film.locations)].sort();
      }
      console.log("ok");
    } catch (err) {
      console.log("skipped");
      console.warn(`    ${String(err)}`);
    }
    await sleep(300);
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
  const missing = [...EXTRA_IDS, ...SUBMITTED_IDS].filter((id) => !have.has(id));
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
await fetchLocations(films);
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
