export interface GameUi {
  id: string;
  title: string;
  emoji: string;
  tagline: string;
  /** path under the site, e.g. "/exobiology" */
  path: string;
}

export const GAMES: GameUi[] = [
  {
    id: "exobiology",
    title: "Exobiology",
    emoji: "🖖",
    tagline: "A daily Star Trek lifeform scan. Guess any Trek entity and converge on today's specimen.",
    path: "/exobiology",
  },
  {
    id: "whodies",
    title: "Who Dies?",
    emoji: "🔪",
    tagline: "A daily horror scene. Five characters, one survivor. Guess who goes first.",
    path: "/whodies",
  },
];

export function gameByPath(path: string): GameUi | undefined {
  return GAMES.find((g) => g.path === path);
}
