export interface GameStats {
  played: number;
  wins: number;
  streak: number;
  best: number;
  /** guesses -> win count */
  dist: Record<number, number>;
  /** day index of the last recorded game */
  lastDay?: number;
}

const KEY = "dailies.stats";

function read(): Record<string, GameStats> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

function write(all: Record<string, GameStats>) {
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function loadStats(gameId: string): GameStats {
  return read()[gameId] ?? { played: 0, wins: 0, streak: 0, best: 0, dist: {} };
}

/** yesterday = day-1 relative to the game day the result belongs to */
export function recordResult(gameId: string, day: number, won: boolean, guesses: number) {
  const all = read();
  const s = all[gameId] ?? { played: 0, wins: 0, streak: 0, best: 0, dist: {} };
  if (s.lastDay === day) return; // already recorded today
  s.played += 1;
  if (won) {
    s.wins += 1;
    s.streak = s.lastDay === day - 1 ? s.streak + 1 : 1;
    s.best = Math.max(s.best, s.streak);
    s.dist[guesses] = (s.dist[guesses] ?? 0) + 1;
  } else {
    s.streak = 0;
  }
  s.lastDay = day;
  all[gameId] = s;
  write(all);
}
