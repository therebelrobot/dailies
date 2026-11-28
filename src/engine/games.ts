export interface GameUi {
  id: string;
  title: string;
  emoji: string;
  tagline: string;
  /** path under the site, e.g. "/exobiology" */
  path: string;
  /** visual skin: "trek" (fanzine) or "horror" (rag) */
  skin: "trek" | "horror";
  /** the poster's standfirst kicker on the newsstand */
  kicker: string;
  /** catalogue line, e.g. "247 entities" */
  count: string;
}

export const GAMES: GameUi[] = [
  {
    id: "exobiology",
    title: "Exobiology",
    emoji: "🖖",
    tagline: "A daily Star Trek lifeform scan. Guess any Trek entity and converge on today's specimen.",
    path: "/exobiology",
    skin: "trek",
    kicker: "Sci-fi fanzine",
    count: "247 entities",
  },
  {
    id: "genrescan",
    title: "Genre Scan",
    emoji: "🎬",
    tagline: "A daily horror-film scan. Guess any film and converge on today's pick across five genre traits.",
    path: "/genrescan",
    skin: "horror",
    kicker: "Pulp horror rag",
    count: "499 films",
  },
];

export function gameByPath(path: string): GameUi | undefined {
  return GAMES.find((g) => g.path === path);
}
