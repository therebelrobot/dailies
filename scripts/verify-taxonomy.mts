/**
 * Acceptance check for dailies#8. Run: node scripts/verify-taxonomy.mts
 * Fails when a derived row is unreviewed, uses a value outside the controlled
 * vocabulary, or still has a disambiguation/formulaic blurb. Read-only.
 */
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const { FILMS } = await import(`${ROOT}/src/data/horrorGenres.ts`);
const overrides = (JSON.parse(await readFile(resolve(ROOT, "taxonomy-overrides.json"), "utf8")) as {
  entries: Array<{
    key: string; subgenre: string; antagonists: string[]; setting: string;
    blurb: string; sources: string[]; changed?: boolean;
  }>;
}).entries;

const SUBGENRES = new Set(["body", "cosmic", "creature", "folk", "found-footage", "giallo", "haunting", "possession", "psychological", "slasher", "vampire", "zombie"]);
const ANTAGONISTS = new Set(["animal", "creature", "cult", "demon", "ghost", "human", "object", "unknown", "vampire", "witch", "zombie"]);
const SETTINGS = new Set(["apartment", "cabin", "city", "house", "institution", "isolated", "road", "rural", "small-town", "space", "suburb", "unknown", "water", "woods"]);

const failures: string[] = [];
const derived = FILMS.filter((f) => f.derived);
const byKey = new Map(overrides.map((e) => [e.key, e]));
const unreviewed = derived.filter((f) => !byKey.has(f.key));
if (unreviewed.length) failures.push(`${unreviewed.length} derived rows have no review entry (e.g. ${unreviewed.slice(0, 5).map((f) => f.key).join(", ")})`);
console.log(`Reviewed: ${derived.length - unreviewed.length}/${derived.length} derived rows`);

const badBlurb = /may refer to|for other uses|^a\s+.+\s+story from \d{4}\.?$/i;
for (const e of overrides) {
  if (!SUBGENRES.has(e.subgenre)) failures.push(`Bad subgenre "${e.subgenre}": ${e.key}`);
  if (!e.antagonists?.length) failures.push(`No antagonists listed: ${e.key}`);
  else {
    if (new Set(e.antagonists).size !== e.antagonists.length) failures.push(`Duplicate antagonists: ${e.key}`);
    if (e.antagonists.includes("unknown") && e.antagonists.length > 1) failures.push(`"unknown" mixed with named threats: ${e.key}`);
    for (const a of e.antagonists) if (!ANTAGONISTS.has(a)) failures.push(`Bad antagonist "${a}": ${e.key}`);
  }
  if (!SETTINGS.has(e.setting)) failures.push(`Bad setting "${e.setting}": ${e.key}`);
  if (!e.blurb?.trim()) failures.push(`Empty blurb: ${e.key}`);
  else if (e.blurb.length > 170) failures.push(`Blurb too long (${e.blurb.length}): ${e.key}`);
  else if (badBlurb.test(e.blurb)) failures.push(`Disambiguation or formulaic blurb: ${e.key}`);
  if (!e.sources.length || e.sources.some((s) => !/^https:\/\//.test(s))) failures.push(`No valid source URL: ${e.key}`);
}

const unknownSettings = derived.filter((f) => f.setting === "unknown").length;
console.log(`Unknown settings remaining: ${unknownSettings}/${derived.length}`);
if (failures.length) {
  console.error(`FAIL (${failures.length}):\n  ${failures.slice(0, 30).join("\n  ")}`);
  process.exit(1);
}
console.log(`ok: all ${derived.length} derived rows reviewed with sourced, in-vocabulary values`);
