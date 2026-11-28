/** Per-day guess state, persisted so a refresh doesn't lose progress. */
export interface DayState {
  guesses: string[];
  result: "win" | "lose" | null;
}

export function loadState(gameId: string, day: number): DayState {
  try {
    const raw = localStorage.getItem(`dailies.state.${gameId}.${day}`);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through */
  }
  return { guesses: [], result: null };
}

export function saveState(gameId: string, day: number, state: DayState) {
  localStorage.setItem(`dailies.state.${gameId}.${day}`, JSON.stringify(state));
}
