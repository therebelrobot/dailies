import { hashString, mulberry32 } from "./rng";

/** The daily resets at midnight in this zone (ET). */
export const DAILY_TZ = "America/New_York";

/** The daily epoch: puzzle #1 was 2024-01-01 in the daily zone. */
const EPOCH = Date.UTC(2024, 0, 1);
const DAY_MS = 86_400_000;

const tzParts = new Intl.DateTimeFormat("en-US", {
  timeZone: DAILY_TZ,
  hour12: false,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Offset of the daily zone from UTC at `at`, in milliseconds (DST included). */
function tzOffset(at: number): number {
  const f: Record<string, number> = {};
  for (const p of tzParts.formatToParts(at)) {
    if (p.type !== "literal") f[p.type] = Number(p.value);
  }
  // "24" is a valid midnight hour in some engines; % 24 folds it to 0.
  const asUTC = Date.UTC(f.year, f.month - 1, f.day, f.hour % 24, f.minute, f.second);
  return asUTC - Math.floor(at / 1000) * 1000;
}

/** `at` shifted into the daily zone, so the UTC getters read the local wall clock. */
function localMs(at: number): number {
  return at + tzOffset(at);
}

/** Days since the daily epoch, stable for the whole local day. */
export function dayIndex(): number {
  return Math.floor((localMs(Date.now()) - EPOCH) / DAY_MS);
}

/** Human-facing puzzle number (1-based). */
export function puzzleNumber(): number {
  return dayIndex() + 1;
}

/** Milliseconds until the next daily puzzle unlocks (local midnight). */
export function msUntilNext(): number {
  const now = Date.now();
  const offset = tzOffset(now);
  const nextMidnight = (Math.floor((now + offset) / DAY_MS) + 1) * DAY_MS;
  // Re-derive the offset at the target instant in case a DST change falls between.
  const instant = nextMidnight - tzOffset(nextMidnight - offset);
  return instant - now;
}

export function formatCountdown(ms: number): string {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

/**
 * Deterministic daily pick. Avoids repeating yesterday's pick so
 * short lists (like the 24 WhoDies scenes) still rotate daily.
 */
export function pickFor<T>(list: T[], day: number, salt: string): T {
  const pick = (d: number) => {
    const rng = mulberry32((hashString(salt) ^ d) >>> 0);
    return Math.floor(rng() * list.length);
  };
  let i = pick(day);
  if (list.length > 1 && i === pick(day - 1)) {
    i = (i + 1) % list.length;
  }
  return list[i];
}
