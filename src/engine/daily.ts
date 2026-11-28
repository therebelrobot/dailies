import { hashString, mulberry32 } from "./rng";

/** The daily epoch: puzzle #1 was 2024-01-01 UTC. */
const EPOCH = Date.UTC(2024, 0, 1);

/** Days since the daily epoch (UTC), stable for the whole calendar day. */
export function dayIndex(): number {
  return Math.floor((Date.now() - EPOCH) / 86_400_000);
}

/** Human-facing puzzle number (1-based). */
export function puzzleNumber(): number {
  return dayIndex() + 1;
}

/** Milliseconds until the next daily puzzle unlocks. */
export function msUntilNext(): number {
  return EPOCH + (dayIndex() + 1) * 86_400_000 - Date.now();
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
