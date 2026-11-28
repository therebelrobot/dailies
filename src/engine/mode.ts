/**
 * Day / night edition. Persisted so the reader's choice survives reloads.
 * Applied to <html> so the whole page (background included) picks it up.
 */
export type Mode = "day" | "night";

const KEY = "dailies.mode";

export function loadMode(): Mode {
  try {
    return localStorage.getItem(KEY) === "night" ? "night" : "day";
  } catch {
    return "day";
  }
}

export function applyMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
}

export function setMode(mode: Mode) {
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    /* private mode — keep it in memory only */
  }
  applyMode(mode);
}

export function toggleMode(): Mode {
  const next: Mode = loadMode() === "night" ? "day" : "night";
  setMode(next);
  return next;
}

/** The icon a toggle should show: a moon offers night, a sun offers day. */
export function modeIcon(mode: Mode): string {
  return mode === "night" ? "☀️" : "🌙";
}
