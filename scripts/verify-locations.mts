/**
 * Acceptance check for dailies#7. Run: node scripts/verify-locations.mts
 * Fails when filming-country coverage is below 80% or a sourced row is
 * malformed. Read-only: it never rewrites the generated data.
 */
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const { FILMS } = await import(`${ROOT}/src/data/horrorGenres.ts`);
const canon = (JSON.parse(await readFile(`${ROOT}/public/horror-films.json`, "utf8")) as { films: Array<{ locations?: string[] }> }).films;
const allowed = new Set(canon.flatMap((f) => f.locations ?? []));
const overrides = (JSON.parse(await readFile(resolve(ROOT, "location-overrides.json"), "utf8")) as {
  entries: Array<{ key: string; locations: string[]; sources: string[]; evidence?: string }>;
}).entries;

const failures: string[] = [];
const withLocations = FILMS.filter((f) => f.locations.length).length;
const pct = Math.round((withLocations / FILMS.length) * 100);
console.log(`Coverage: ${withLocations}/${FILMS.length} (${pct}%)`);
if (pct < 80) failures.push(`Coverage ${pct}% is below the 80% acceptance threshold (need ${Math.ceil(FILMS.length * 0.8)} films).`);

const keys = new Set(FILMS.map((f) => f.key));
const seen = new Set<string>();
for (const [i, e] of overrides.entries()) {
  if (seen.has(e.key)) failures.push(`Duplicate override entry ${i + 1}: ${e.key}`);
  seen.add(e.key);
  if (!keys.has(e.key)) failures.push(`Override key is not a playable film: ${e.key}`);
  if (!e.locations.length) failures.push(`Override has no country: ${e.key}`);
  for (const loc of e.locations) if (!allowed.has(loc)) failures.push(`Country "${loc}" is not in the canon country list: ${e.key}`);
  if (!e.sources.length || e.sources.some((s) => !/^https:\/\//.test(s))) failures.push(`Override has no valid source URL: ${e.key}`);
  if (!e.evidence?.trim()) failures.push(`Override has no evidence quote: ${e.key}`);
}

for (const f of FILMS) {
  for (const loc of f.locations) if (!allowed.has(loc)) failures.push(`Generated film has an unknown country "${loc}": ${f.key}`);
}

if (failures.length) {
  console.error(`FAIL (${failures.length}):\n  ${failures.slice(0, 30).join("\n  ")}`);
  process.exit(1);
}
console.log(`ok: ${overrides.length} sourced rows, coverage ${pct}%, all countries canonical`);
