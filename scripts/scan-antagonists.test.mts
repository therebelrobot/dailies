/**
 * Executable check for the multi-threat model: the Threat chip must match
 * lists, not a single value. Run: node --test scripts/scan-antagonists.test.mts
 */
import assert from "node:assert/strict";
import test from "node:test";
import { dailyPool, scan } from "../src/games/genrescan.ts";
import { pickFor } from "../src/engine/daily.ts";
import type { HorrorFilm } from "../src/data/horrorGenres.ts";

function film(key: string, antagonists: string[]): HorrorFilm {
  return {
    key, title: key, year: 2000, decade: 2000,
    subgenre: "haunting", antagonists: antagonists as HorrorFilm["antagonists"],
    setting: "house", locations: [], directors: [], countries: [],
    wikidataId: `test:${key}`, blurb: "test",
  };
}

test("identical threat lists hit in any order", () => {
  assert.equal(scan(film("a", ["vampire", "zombie"]), film("b", ["zombie", "vampire"])).antagonist, "hit");
  assert.equal(scan(film("a", ["human"]), film("b", ["human"])).antagonist, "hit");
});

test("a shared threat is a partial, including a subset of a larger list", () => {
  assert.equal(scan(film("a", ["vampire", "zombie"]), film("b", ["vampire", "human"])).antagonist, "partial");
  assert.equal(scan(film("a", ["vampire"]), film("b", ["vampire", "zombie"])).antagonist, "partial");
});

test("neighbouring threats are a partial, unrelated ones a miss", () => {
  assert.equal(scan(film("a", ["demon"]), film("b", ["ghost"])).antagonist, "partial");
  assert.equal(scan(film("a", ["human"]), film("b", ["zombie"])).antagonist, "miss");
});

test("films with no reliable setting are never daily answers", () => {
  const pool = dailyPool();
  assert.equal(pool.some((f) => f.setting === "unknown"), false);
  for (let day = 0; day < 365; day++) {
    assert.notEqual(pickFor(pool, day, "genrescan").setting, "unknown");
  }
});
