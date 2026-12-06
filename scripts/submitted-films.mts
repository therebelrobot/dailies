/**
 * Derive Genre Scan taxonomy rows for films in submitted-films.json that are not
 * yet in the curated pool.
 *
 * This is a best-effort classification from three sources: submitted genre tags,
 * Wikidata/Wikipedia metadata, and the first paragraph of the film's English
 * Wikipedia article. It is deliberately conservative: a field with no usable
 * signal becomes "unknown" rather than a guess. Derived rows are marked
 * `derived: true` in the generated game data so they can be refined by hand.
 *
 *   node scripts/submitted-films.mts --sample   # preview without writing
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const FILMS_FILE = resolve(ROOT, "submitted-films.json");
const CANON_FILE = resolve(ROOT, "public/horror-films.json");
const EXTRACTS_CACHE = resolve(HERE, ".cache/wikipedia-extracts.json");
const API = "https://en.wikipedia.org/w/api.php";
const UA = "dailies-build/1.0 (https://github.com/therebelrobot/dailies)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface SubmittedFilm {
  title: string;
  year: number;
  imdb_id: string;
  category: string[];
  genres: string[];
}
interface CanonFilm {
  id: string;
  title: string;
  year: number;
  directors: string[];
  countries: string[];
  genres: string[];
  imdb?: string;
  wiki?: string;
  locations?: string[];
}

const SUBGENRE_RULES: Array<[string, RegExp]> = [
  // Bare "zombie" is often a person's name (Rob Zombie, Sheri Moon Zombie), so
  // only plural/usages in a film context count. Titles are checked separately.
  ["zombie", /\bzombies\b|zombie (film|horror|apocalypse|outbreak)|undead|living dead|28 (days|weeks|years) later|resident evil|world war z/i],
  ["vampire", /\bvampire|dracula|nosferatu|bloodsucker/i],
  ["found-footage", /found[ -]footage|blair witch|paranormal activity|unfriended|videotape|videocassette|screencast/i],
  ["possession", /possess|exorcism|exorcist|demon|\bdevil|satan|lucifer|antichrist|evil dead/i],
  ["haunting", /ghost|haunt(ed|ing)?|poltergeist|specter|apparition|s[eé]ance|\bmedium\b/i],
  ["folk", /folk horror|wicker|midsommar|\bwitch\b/i],
  ["giallo", /giallo|argent[oó]|\bbava\b/i],
  ["body", /body horror|mutat|transform|flesh|surgery|experiment|clone|cannibal|infection/i],
  ["creature", /werewolf|wolfman|lycanthrope|bigfoot|monster|creature|kaiju|godzilla|\bkong\b|\bgiant\b|\bbeast\b|shark|croc|spider|graboid|\balien|ufo|extraterrestrial|spaceship|astronaut/i],
  ["cosmic", /cosmic|lovecraft|the void|interstellar|outer space|otherworldly/i],
  ["slasher", /slasher|serial killer|massacre|\bkiller\b|\bmurder|\bstalk|chainsaw|machete|hockey mask|final girl/i],
  ["psychological", /psychological|thriller|mystery|\bcrime\b|suspense|conspiracy/i],
];

/** Genre signals that are only trusted in the article text (titles like
 * "Cult of Chucky" would otherwise be filed under folk horror). */
const EXTRACT_ONLY_RULES: Array<[string, RegExp]> = [
  ["folk", /\bcult\b|\bpagan|ritual|ancient|\bshaman|folk horror/i],
  ["haunting", /haunt(ed|ing)?|poltergeist|\bghost\b/i],
  ["possession", /possess|exorcism|exorcist|\bdemon\b/i],
];

const SETTING_RULES: Array<[string, RegExp]> = [
  ["space", /spaceship|astronaut|spacecraft|\bspace\b|\borbit|interstellar|\bplanet\b|space station/i],
  ["water", /ocean|\bsea\b|\blake\b|\bbeach|shipwreck|submarine|underwater|under the sea|\bisland\b/i],
  ["institution", /school|college|university|hospital|asylum|prison|laboratory|\blab\b|\boffice\b|factory|institute|clinic|academy/i],
  ["apartment", /apartment|\bhotel\b|\bmotel\b|high-rise|tower block/i],
  ["road", /highway|\broad\b|roadside|motorway|\bdriving\b/i],
  ["cabin", /\bcabin\b| lakeside hut/i],
  ["woods", /\bwoods\b|\bforest\b|\bjungle\b/i],
  ["rural", /farm|rural|village|countryside|mountain|desert|prairie|\bbarn\b/i],
  ["small-town", /small[ -]town|\btown\b|township/i],
  ["suburb", /suburb|neighborhood|housing estate/i],
  ["city", /\bcity\b|urban|new york|london|tokyo|los angeles|seattle|manhattan|brooklyn|\bparis\b|\bberlin\b/i],
  ["house", /\bhouse\b|\bhome\b|mansion|\bestate\b|basement|\battic\b/i],
  ["isolated", /isolated|remote|abandoned|bunker|compound|lighthouse/i],
];

function classify(text: string, rules: Array<[string, RegExp]>, fallback: string): string {
  for (const [value, re] of rules) if (re.test(text)) return value;
  return fallback;
}

function antagonistFor(subgenre: string, text: string): string[] {
  const one = (v: string) => [v];
  if (subgenre === "zombie") return one("zombie");
  if (subgenre === "vampire") return one("vampire");
  if (subgenre === "possession") return one("demon");
  if (subgenre === "haunting") return one("ghost");
  if (subgenre === "folk") return one(/\bcult\b|pagan/.test(text) ? "cult" : /\bwitch\b/.test(text) ? "witch" : "human");
  if (subgenre === "creature") return one(/\bbear\b|\bdog\b|\bwolf\b|\banimal\b/i.test(text) && !/werewolf|wolfman/i.test(text) ? "animal" : "creature");
  if (subgenre === "found-footage" || subgenre === "cosmic") return one("unknown");
  return one("human");
}

function blurbFor(extract: string, title: string, subgenre: string, setting: string, year: number): string {
  const clean = extract
    .replace(/\[\d+\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return `A ${subgenre} ${setting} story from ${year}.`;
  const first = clean.match(/^.+?[.!?](?=\s|$)/s)?.[0] ?? clean;
  const trimmed = first.length > 170 ? first.slice(0, 167).replace(/\s+\S*$/, "") + "…" : first;
  return trimmed;
}

function pageTitle(wiki: string): string {
  const slug = wiki.split("/wiki/")[1] ?? "";
  // Keep the disambiguator: "Halloween II (2009 film)" and "Halloween II" are
  // different articles, and the latter is a disambiguation page.
  return decodeURIComponent(slug).replace(/_/g, " ").trim();
}

const norm = (s: string) => s.toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ").trim();

async function loadExtracts(pages: string[]): Promise<Map<string, string>> {
  let cache = new Map<string, string>();
  try {
    cache = new Map(Object.entries(JSON.parse(await readFile(EXTRACTS_CACHE, "utf8")) as Record<string, string>));
  } catch { /* first run */ }
  // Keep the original title casing for the API: MediaWiki titles are
  // case-sensitive on the first letter, so a lowercased key is a missing page.
  const wantedMap = new Map<string, string>();
  for (const p of pages) {
    const key = norm(p);
    if (key && !cache.get(key) && !wantedMap.has(key)) wantedMap.set(key, p);
  }
  const wanted = [...wantedMap];
  for (let i = 0; i < wanted.length; i += 20) {
    const batch = wanted.slice(i, i + 20);
    const url = `${API}?${new URLSearchParams({
      action: "query", prop: "extracts", exintro: "1", explaintext: "1", redirects: "1",
      exlimit: "20", format: "json", titles: batch.map(([, title]) => title).join("|"),
    })}`;
    let data: any;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30_000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        data = await res.json();
        break;
      } catch (err) {
        if (attempt === 3) throw err;
        await sleep(attempt * 1500);
      }
    }
    const aliases = new Map<string, string>();
    for (const r of data?.query?.normalized ?? []) aliases.set(norm(r.from), norm(r.to));
    for (const r of data?.query?.redirects ?? []) aliases.set(norm(r.from), norm(r.to));
    const resolveAlias = (t: string) => {
      let x = norm(t);
      const seen = new Set<string>();
      while (aliases.has(x) && !seen.has(x)) { seen.add(x); x = aliases.get(x)!; }
      return x;
    };
    for (const page of Object.values(data?.query?.pages ?? {}) as any[]) {
      cache.set(resolveAlias(page.title ?? ""), page.extract ?? "");
    }
    for (const [key] of batch) if (!cache.has(key)) cache.set(key, "");
    await sleep(200);
  }
  await mkdir(dirname(EXTRACTS_CACHE), { recursive: true });
  await writeFile(EXTRACTS_CACHE, JSON.stringify(Object.fromEntries(cache)));
  return cache;
}

export interface DerivedRow {
  key: string; title: string; year: number; decade: number;
  subgenre: string; antagonists: string[]; setting: string; locations: string[];
  directors: string[]; countries: string[]; imdb: string; wiki?: string;
  wikidataId: string; blurb: string; derived: true;
  /** Source URL for the reviewed taxonomy (dailies#8). */
  taxonomySource?: string;
  /** Source URLs for researched filming countries (dailies#7). */
  locationSources?: string[];
}

/** Build rows for submitted films not represented by `takenKeys` / `takenImdb`. */
export async function deriveSubmittedFilms(takenKeys: Set<string>, takenImdb: Set<string>): Promise<DerivedRow[]> {
  const submitted = (JSON.parse(await readFile(FILMS_FILE, "utf8")) as { films: SubmittedFilm[] }).films;
  const canon = (JSON.parse(await readFile(CANON_FILE, "utf8")) as { films: CanonFilm[] }).films;
  const canonByImdb = new Map(canon.filter((f) => f.imdb).map((f) => [f.imdb!, f]));

  const pending: Array<{ o: SubmittedFilm; c?: CanonFilm }> = [];
  const seenImdb = new Set(takenImdb);
  const seenKey = new Set(takenKeys);
  for (const o of submitted) {
    const key = `${o.title} (${o.year})`;
    if (seenImdb.has(o.imdb_id) || seenKey.has(key)) continue;
    seenImdb.add(o.imdb_id); seenKey.add(key);
    pending.push({ o, c: canonByImdb.get(o.imdb_id) });
  }

  const extracts = await loadExtracts(pending.map(({ c }) => (c?.wiki ? pageTitle(c.wiki) : "")));
  return pending.map(({ o, c }) => {
    const extract = c?.wiki ? extracts.get(norm(pageTitle(c.wiki))) ?? "" : "";
    // "Rob Zombie" is a director, not a zombie film keyword.
    const searchable = extract.replace(/\bRob Zombie\b/gi, "");
    const text = [o.title, c?.title ?? "", o.genres.join(" "), c?.genres.join(" ") ?? "", searchable.slice(0, 700)]
      .filter(Boolean).join(" ").toLowerCase();
    const subgenre = (/\bzombie/i.test(`${o.title} ${c?.title ?? ""}`) ? "zombie" : null) ||
      classify(text, SUBGENRE_RULES, "") ||
      classify(searchable.slice(0, 700).toLowerCase(), EXTRACT_ONLY_RULES, "psychological");
    const setting = classify(text, SETTING_RULES, "unknown");
    return {
      key: `${o.title} (${o.year})`, title: o.title, year: o.year,
      decade: Math.floor(o.year / 10) * 10,
      subgenre, antagonists: antagonistFor(subgenre, text), setting,
      locations: c?.locations ?? [],
      directors: c?.directors ?? [], countries: c?.countries ?? [],
      imdb: o.imdb_id, wiki: c?.wiki, wikidataId: c?.id ?? `imdb:${o.imdb_id}`,
      blurb: blurbFor(extract, o.title, subgenre, setting, o.year), derived: true as const,
    };
  });
}

/** Render a derived row as a TypeScript object literal. */
export function renderDerivedRow(r: DerivedRow): string {
  const fields = [
    `key: ${JSON.stringify(r.key)}`, `title: ${JSON.stringify(r.title)}`, `year: ${r.year}`,
    `decade: ${r.decade}`, `subgenre: ${JSON.stringify(r.subgenre)}`,
    `antagonists: ${JSON.stringify(r.antagonists)}`, `setting: ${JSON.stringify(r.setting)}`,
    `locations: ${JSON.stringify(r.locations)}`,
    ...(r.locationSources?.length ? [`locationSources: ${JSON.stringify(r.locationSources)}`] : []),
    `directors: ${JSON.stringify(r.directors)}`,
    `countries: ${JSON.stringify(r.countries)}`, `imdb: ${JSON.stringify(r.imdb)}`,
    r.wiki ? `wiki: ${JSON.stringify(r.wiki)}` : null,
    `wikidataId: ${JSON.stringify(r.wikidataId)}`, `blurb: ${JSON.stringify(r.blurb)}`,
    r.taxonomySource ? `taxonomySource: ${JSON.stringify(r.taxonomySource)}` : null,
    `derived: true`,
  ].filter(Boolean);
  return `  {\n    ${fields.join(",\n    ")},\n  },`;
}

if (process.argv.includes("--sample")) {
  const { FILMS } = await import(`${ROOT}/src/data/horrorGenres.ts`);
  const rows = await deriveSubmittedFilms(new Set(FILMS.map((f) => f.key)), new Set(FILMS.map((f) => f.imdb).filter(Boolean) as string[]));
  const submitted = (JSON.parse(await readFile(FILMS_FILE, "utf8")) as { films: SubmittedFilm[] }).films;
  const byKey = new Map(submitted.map((o) => [`${o.title} (${o.year})`, o]));
  const sample = [...rows].sort((a, b) => a.title.localeCompare(b.title)).filter((_, i) => i % 19 === 0).slice(0, 18);
  const tally = (field: "subgenre" | "antagonists" | "setting") => {
    const counts = new Map<string, number>();
    for (const r of rows) {
      for (const v of field === "antagonists" ? r.antagonists : [r[field]]) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    return Object.fromEntries([...counts].sort((a, b) => b[1] - a[1]));
  };
  console.log(JSON.stringify({
    derivedRows: rows.length,
    sample: sample.map((r) => ({ ...r, filmCategory: byKey.get(r.key)?.category })),
    distribution: {
      subgenre: tally("subgenre"), antagonists: tally("antagonists"), setting: tally("setting"),
      withFilmingCountry: rows.filter((r) => r.locations.length).length,
    },
  }, null, 2));
}
