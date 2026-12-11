/**
 * Regenerates src/data/exobiology-appearances.ts from Memory Alpha.
 *
 * Reads each entity's canonical Memory Alpha page (following redirects),
 * extracts its Appearances section, and counts distinct episode/film entries.
 * The API returns wikitext, so the {{E|...}} / {{TNG|...}} / {{Film|N}}
 * templates are the appearance records — no rendered HTML to scrape.
 *
 * Run: node --import ./scripts/register-ts.mts scripts/build-exobiology-appearances.mts
 */
import { writeFileSync } from "node:fs";
import { ENTITIES } from "../src/data/exobiology.ts";

const API = "https://memory-alpha.fandom.com/api.php";
const SERIES = "TOS|TAS|DIS|SNW|TNG|DS9|VOY|ENT|PIC|LD|PRO";
const TEMPLATE = new RegExp(
  `\\{\\{(?:E|e)\\|([^{}]+)\\}\\}|\\{\\{(${SERIES})\\|([^{}]*)\\}\\}|\\{\\{Film\\|([0-9]+)\\}\\}`,
  "gi",
);

/** Distinct episode/film keys in a page's wikitext. */
function appearanceKeys(wikitext: string): Set<string> {
  const heading = wikitext.match(/^(=+)\s*Appearances\s*=+\s*$/im);
  const section = !heading ? wikitext : (() => {
    // Stop at the next heading of the same or a higher level; deeper ones are subsections.
    const rest = wikitext.slice(heading.index + heading[0].length);
    const end = rest.search(new RegExp(`^={2,${heading[1].length}}[^=]`, "m"));
    return end < 0 ? rest : rest.slice(0, end);
  })();

  const keys = new Set<string>();
  for (const m of section.matchAll(TEMPLATE)) {
    if (m[1]) keys.add(`e:${m[1].trim().toLowerCase()}`);
    else if (m[2]) {
      for (const ep of m[3].split("|")) {
        if (ep.trim()) keys.add(`${m[2].toLowerCase()}:${ep.trim().toLowerCase()}`);
      }
    } else if (m[4]) keys.add(`film:${m[4]}`);
  }
  return keys;
}

async function fetchPages(titles: string[]): Promise<Map<string, string>> {
  const params = new URLSearchParams({
    action: "query",
    prop: "revisions",
    rvprop: "content",
    rvslots: "main",
    titles: titles.join("|"),
    format: "json",
    redirects: "1",
  });
  const res = await fetch(`${API}?${params}`);
  if (!res.ok) throw new Error(`Memory Alpha API ${res.status}`);
  const data = await res.json() as {
    query?: {
      redirects?: { from: string; to: string }[];
      pages?: Record<string, {
        title: string;
        revisions?: { slots?: { main?: { "*"?: string } } }[];
      }>;
    };
  };

  const finalTitle = new Map<string, string>();
  for (const r of data.query?.redirects ?? []) finalTitle.set(r.from, r.to);
  const wikitext = new Map<string, string>();
  for (const page of Object.values(data.query?.pages ?? {})) {
    const text = page.revisions?.[0]?.slots?.main?.["*"] ?? "";
    wikitext.set(page.title, text);
  }

  const out = new Map<string, string>();
  for (const title of titles) {
    let target = title;
    const seen = new Set<string>();
    while (!seen.has(target) && finalTitle.has(target)) {
      seen.add(target);
      target = finalTitle.get(target)!;
    }
    out.set(title, wikitext.get(target) ?? "");
  }
  return out;
}

/**
 * Pages with no Appearances section get their count from prose mentions, which
 * is unreliable. These are hand-checked (episodes, with films counted once).
 */
const NO_SECTION_COUNTS: Record<string, number> = {
  "Gabriel Lorca": 15,
  "Valeris": 1,
  "Cyrano Jones": 2,
  "Kruge": 1,
  "Gorkon": 1,
  "Azetbur": 1,
  "Chang": 1,
  "Horta": 1,
  "Juliana Tainer": 1,
  "Duras": 2,
  "Toral": 1,
  "Kivas Fajo": 1,
  "Tam Elbrun": 1,
  "James Moriarty": 2,
  "Traveler": 2,
  "Tahna Los": 2,
  "Laas": 1,
  "Omet'iklan": 1,
  "Remata'Klan": 1,
  "Ikat'ika": 1,
  "Kilana": 1,
  "Eris": 1,
  "Iden": 1,
  "Danara Pel": 1,
  "Sulan": 1,
  "Annorax": 1,
  "Obrist": 1,
  "Tallinn": 5,
  "Sneed": 1,
  "Peanut Hamper": 5,
  "AGIMUS": 5,
  "Drednok": 5,
  "Ash Tyler": 10,
  "Kol": 5,
  "L'ak": 5,
  "Will Decker": 1,
  "Ilia": 1,
  "Valkris": 1,
  "Tolian Soran": 1,
  "Ru'afo": 1,
  "Shinzon": 1,
  "Donatra": 1,
  "Nero": 1,
  "Ayel": 1,
  "George Kirk": 1,
};

/** Aster's carve-outs: significance or cross-series recurrence the wiki undercounts. */
const OVERRIDES: Record<string, number> = {
  Trelane: 3, // The Squire of Gothos; Wedding Bell Blues; Like Chronitons Through the Hourglass
  "Harry Mudd": 6, // TOS x2, TAS, DIS x2, SNW
  // These pages list a series grouping without enumerating episodes ("Every
  // episode except…" or just {{s|DIS}}), so the raw count understates them.
  "Michael Burnham": 50,
  "Kira Nerys": 100,
  "Harry Kim": 166,
};

const wikiTitles = ENTITIES.map((e) => e.wiki ?? e.name);
const counts: Record<string, number> = {};
for (let i = 0; i < wikiTitles.length; i += 50) {
  const pages = await fetchPages(wikiTitles.slice(i, i + 50));
  for (const entity of ENTITIES.slice(i, i + 50)) {
    const text = pages.get(entity.wiki ?? entity.name);
    if (entity.name in OVERRIDES) counts[entity.name] = OVERRIDES[entity.name];
    else if (!text || !/=+\s*Appearances\s*=+/i.test(text)) {
      const handChecked = NO_SECTION_COUNTS[entity.name];
      if (handChecked === undefined) throw new Error(`No appearance count for ${entity.name}`);
      counts[entity.name] = handChecked;
    } else counts[entity.name] = appearanceKeys(text).size;
  }
  process.stderr.write(`  ${Math.min(i + 50, wikiTitles.length)}/${wikiTitles.length}\n`);
}

const body = Object.entries(counts)
  .map(([name, count]) => `  ${JSON.stringify(name)}: ${count},`)
  .join("\n");
writeFileSync(
  new URL("../src/data/exobiology-appearances.ts", import.meta.url),
  `/**
 * Generated by scripts/build-exobiology-appearances.mts — edit the script, not this file.
 * Distinct Memory Alpha episode/film appearances per entity. Used by dailyPool()
 * to keep guests with two or fewer appearances out of the answer pool.
 */
export const APPEARANCES: Record<string, number> = {\n${body}\n};\n`,
);
