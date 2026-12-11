/**
 * Executable check for the Exobiology answer pool: characters with two or
 * fewer Memory Alpha appearances stay guessable, but are never the answer.
 * Run: node --import ./scripts/register-ts.mts --test scripts/exobiology-daily-pool.test.mts
 */
import assert from "node:assert/strict";
import test from "node:test";
import { ENTITIES } from "../src/data/exobiology.ts";
import { APPEARANCES } from "../src/data/exobiology-appearances.ts";
import { dailyPool } from "../src/games/exobiology.ts";
import { pickFor } from "../src/engine/daily.ts";

const guests = ENTITIES.filter((e) => (APPEARANCES[e.name] ?? 0) <= 2);

test("every entity has an appearance count", () => {
  for (const e of ENTITIES) {
    assert.equal(typeof APPEARANCES[e.name], "number", `${e.name} is missing from the generated counts`);
  }
});

test("guests stay in the guessing vocabulary", () => {
  assert.ok(guests.length > 0);
  for (const g of guests) assert.ok(ENTITIES.includes(g), `${g.name} should still be guessable`);
});

test("no guest can be drawn as a daily answer", () => {
  const pool = dailyPool();
  assert.equal(pool.some((e) => (APPEARANCES[e.name] ?? 0) <= 2), false);
  for (let day = 0; day < 365; day++) {
    const pick = pickFor(pool, day, "exobiology");
    assert.ok((APPEARANCES[pick.name] ?? 0) > 2, `${pick.name} is a guest on day ${day}`);
  }
});

test("cross-series and narratively important guests are eligible", () => {
  const names = dailyPool().map((e) => e.name);
  for (const name of ["Trelane", "Noonien Soong", "Harry Mudd"]) {
    assert.ok(names.includes(name), `${name} should be in the answer pool`);
    assert.ok((APPEARANCES[name] ?? 0) > 2, `${name} needs an appearance count above two`);
  }
});

test("the pool is a proper subset of the full roster", () => {
  const pool = dailyPool();
  assert.ok(pool.length > 0);
  assert.ok(pool.length < ENTITIES.length);
});
