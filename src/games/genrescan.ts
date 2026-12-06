import { FILMS, type HorrorFilm } from "../data/horrorGenres";
import { pickFor, dayIndex, puzzleNumber } from "../engine/daily";
import { loadState, saveState, type DayState } from "../engine/state";
import { loadStats, recordResult, type GameStats } from "../engine/stats";
import { createAutocomplete, type AcItem } from "../engine/autocomplete";
import { el, renderHeader, openModal, toast } from "../engine/shell";
import { GAMES } from "../engine/games";
import { renderSubmissionModule } from "../submissions";
import { renderStatsModal, renderHelpModal, renderEndCard, stampChip, punchCard, converge, editionTabs, normalizeState, sourceList, type SourceLink } from "./shared";

const MAX_GUESSES = 10;
const game = GAMES.find((g) => g.id === "genrescan")!;

const validFilm = (key: string) => FILMS.some((f) => f.key === key);

/** Films with no reliable setting stay guessable in practice but are never daily answers. */
export function dailyPool(): HorrorFilm[] {
  return FILMS.filter((f) => f.setting !== "unknown");
}

type Chip = "hit" | "partial" | "miss";

interface Scan {
  subgenre: Chip;
  antagonist: Chip;
  setting: Chip;
  locations: Chip;
  decade: Chip;
  score: number;
}

/** Green only when the two filming-country lists are identical; yellow on any
 * shared country; black otherwise. A film with no known locations never hits. */
function locationChip(guess: string[], target: string[]): Chip {
  if (!guess.length || !target.length) return "miss";
  const a = [...guess].sort().join("|");
  const b = [...target].sort().join("|");
  return chipState(a === b, guess.some((loc) => target.includes(loc)));
}

/**
 * Adjacency groups: guessing a neighbour of the answer's value lights the chip
 * amber instead of black. This is the teaching part — it scores a film's place
 * in the genre rather than just right/wrong.
 */
const SUBGENRE_GROUPS: string[][] = [
  ["slasher", "giallo", "psychological"],
  ["haunting", "possession", "folk"],
  ["creature", "cosmic", "zombie", "vampire", "body"],
  ["found-footage", "haunting", "creature"],
];
const ANTAGONIST_GROUPS: string[][] = [
  ["ghost", "demon", "witch"],
  ["zombie", "vampire", "creature"],
  ["human", "cult"],
  ["animal", "creature"],
];
const SETTING_GROUPS: string[][] = [
  ["house", "apartment", "suburb"],
  ["cabin", "woods", "rural", "isolated"],
  ["small-town", "suburb", "rural"],
  ["city", "apartment"],
  ["space", "isolated"],
  ["institution", "city"],
  ["water", "isolated"],
];

function related(groups: string[][], a: string, b: string): boolean {
  return groups.some((g) => g.includes(a) && g.includes(b));
}

function chipState(exact: boolean, adjacent: boolean): Chip {
  return exact ? "hit" : adjacent ? "partial" : "miss";
}

export function scan(guess: HorrorFilm, target: HorrorFilm): Scan {
  const subgenre = chipState(guess.subgenre === target.subgenre, related(SUBGENRE_GROUPS, guess.subgenre, target.subgenre));
  const threatsMatch = guess.antagonists.length === target.antagonists.length &&
    guess.antagonists.every((a) => target.antagonists.includes(a));
  const antagonist = chipState(
    threatsMatch,
    guess.antagonists.some((a) => target.antagonists.some((b) => a === b || related(ANTAGONIST_GROUPS, a, b))),
  );
  const setting = chipState(guess.setting === target.setting, related(SETTING_GROUPS, guess.setting, target.setting));
  const locations = locationChip(guess.locations, target.locations);
  const decade = chipState(guess.decade === target.decade, Math.abs(guess.decade - target.decade) === 10);
  const pts = (c: Chip, w: number) => (c === "hit" ? w : c === "partial" ? w / 2 : 0);
  const raw = pts(subgenre, 30) + pts(antagonist, 25) + pts(setting, 20) + pts(locations, 15) + pts(decade, 10);
  const score = guess === target ? 100 : Math.min(Math.round(raw), 99);
  return { subgenre, antagonist, setting, locations, decade, score };
}

const CHIP_EMOJI: Record<Chip, string> = { hit: "🟩", partial: "🟨", miss: "⬛" };

const AC_ITEMS: AcItem[] = FILMS.map((f) => ({ value: f.key, label: f.title, hint: String(f.year) }));

function filmLabel(f: HorrorFilm): string {
  return `${f.title} (${f.year})`;
}

/** IMDb page for a film, when the id is known. */
function imdbUrl(f: HorrorFilm): string | null {
  return f.imdb ? `https://www.imdb.com/title/${f.imdb}/` : null;
}

/** Every external source the game can point a reader at. IMDb leads. */
function filmSources(f: HorrorFilm): SourceLink[] {
  const links: SourceLink[] = [];
  const imdb = imdbUrl(f);
  if (imdb) links.push({ label: "IMDb", url: imdb, title: `${filmLabel(f)} on IMDb` });
  if (f.wiki) links.push({ label: "Wikipedia", url: f.wiki, title: `Read ${filmLabel(f)} on Wikipedia` });
  return links;
}

/** The preferred page for a film: IMDb when we have it, else Wikipedia. */
function primaryUrl(f: HorrorFilm): string | undefined {
  return imdbUrl(f) ?? f.wiki;
}

function guessRow(guess: HorrorFilm, s: Scan): { row: HTMLElement; scoreEl: HTMLElement } {
  const row = el("div", "grow");
  const head = el("div", "ghead");
  const left = el("span", "");
  const label = filmLabel(guess);
  const primary = primaryUrl(guess);
  if (primary) {
    const name = el<HTMLAnchorElement>("a", "gname", label);
    name.href = primary;
    name.target = "_blank";
    name.rel = "noopener noreferrer";
    name.title = imdbUrl(guess) ? `${label} on IMDb` : `Read ${label} on Wikipedia`;
    left.appendChild(name);
  } else {
    left.appendChild(el("span", "gname", label));
  }
  const srcs = filmSources(guess);
  if (srcs.length) {
    const cands = el("span", "cands");
    cands.appendChild(sourceList(srcs));
    left.appendChild(cands);
  }
  head.appendChild(left);
  const scoreEl = el("span", "gscore", `${s.score}%`);
  head.appendChild(scoreEl);
  row.appendChild(head);

  const chips = el("div", "chips");
  chips.appendChild(stampChip("Subgenre", guess.subgenre, s.subgenre));
  chips.appendChild(stampChip("Threat", guess.antagonists.join(", "), s.antagonist));
  chips.appendChild(stampChip("Setting", guess.setting, s.setting));
  chips.appendChild(stampChip("Locations", guess.locations.join(", ") || "Unknown", s.locations));
  chips.appendChild(stampChip("Decade", `${guess.decade}s`, s.decade));
  row.appendChild(chips);
  return { row, scoreEl };
}

function shareText(state: DayState, target: HorrorFilm): string {
  const won = state.result === "win";
  const tries = state.guesses.length;
  const lines = [
    `🎬 Cinephobia No. ${puzzleNumber()}`,
    won ? `I got it in ${tries} ${tries === 1 ? "try" : "tries"}!` : "I was stumped by today's film.",
  ];
  // A loss can run to ten rows; keep the grid compact and show only the last few.
  const shown = won ? state.guesses : state.guesses.slice(-5);
  for (const key of shown) {
    const g = FILMS.find((f) => f.key === key)!;
    if (g === target) {
      lines.push("🟩🟩🟩🟩🟩");
      continue;
    }
    const s = scan(g, target);
    lines.push(CHIP_EMOJI[s.subgenre] + CHIP_EMOJI[s.antagonist] + CHIP_EMOJI[s.setting] + CHIP_EMOJI[s.locations] + CHIP_EMOJI[s.decade]);
  }
  lines.push("", `Play today's puzzle: ${window.location.origin}${game.path}`);
  return lines.join("\n");
}

/** A random film, avoiding the given films where possible. */
function randomTarget(exclude: HorrorFilm[]): HorrorFilm {
  const pool = FILMS.filter((f) => !exclude.includes(f));
  const list = pool.length ? pool : FILMS;
  return list[Math.floor(Math.random() * list.length)];
}

export function renderGenreScan(root: HTMLElement) {
  const day = dayIndex();
  const dailyTarget = pickFor(dailyPool(), day, "genrescan");
  const stats: GameStats = loadStats(game.id);

  let mode: "daily" | "practice" = "daily";
  let target = dailyTarget;
  let state: DayState = normalizeState(loadState(game.id, day), validFilm);
  let bestScore = 0;
  let bestScoreEl: HTMLElement | null = null;

  root.innerHTML = "";
  const wrap = el("div", "game-wrap");

  renderHeader({
    parent: root,
    homeHref: "/",
    label: game.title,
    emoji: game.emoji,
    theme: "horror",
    onHelp: () => openModal(`How to play ${game.title}`, renderHelpModal("genrescan")),
    onStats: () => openModal("The Almanac", renderStatsModal(stats, MAX_GUESSES)),
  });

  const tabs = editionTabs({ onDaily: () => setMode("daily"), onPractice: () => setMode("practice") });
  wrap.appendChild(tabs.root);

  const DAILY_COPY = "One horror film hides in today's rag. Guess any film — the page scores its <b>genre DNA</b> across subgenre, threat, setting, filming locations and decade.";
  const standfirst = el("p", "standfirst", DAILY_COPY);
  wrap.appendChild(standfirst);

  const punch = punchCard(MAX_GUESSES);
  wrap.appendChild(punch.root);
  const conv = converge();
  wrap.appendChild(conv.root);

  const log = el("div", "guess-log log");
  wrap.appendChild(log);

  const ac = createAutocomplete(AC_ITEMS, (value) => submitGuess(value));
  const formline = el("div", "formline");
  formline.appendChild(ac.root);
  const stampBtn = el<HTMLButtonElement>("button", "stampbtn", "Submit");
  stampBtn.type = "button";
  stampBtn.addEventListener("click", () => submitGuess(ac.input.value));
  formline.appendChild(stampBtn);
  wrap.appendChild(formline);

  wrap.appendChild(el("p", "hint", "🟩 exact · 🟨 a neighbour in the taxonomy · ⬛ unrelated."));
  wrap.appendChild(renderSubmissionModule("movie"));

  const endArea = el("div", "end-area");
  wrap.appendChild(endArea);
  root.appendChild(wrap);

  const finished = () => state.result !== null;

  function resetBoard() {
    log.innerHTML = "";
    endArea.innerHTML = "";
    ac.input.disabled = false;
    ac.input.value = "";
    bestScore = 0;
    bestScoreEl = null;
  }

  function refreshProgress() {
    punch.set(state.guesses.length);
    conv.set(bestScore);
  }

  function addRow(f: HorrorFilm, s: Scan) {
    const { row, scoreEl } = guessRow(f, s);
    log.appendChild(row);
    if (s.score > bestScore) {
      bestScore = s.score;
      bestScoreEl?.classList.remove("top");
      scoreEl.classList.add("top");
      bestScoreEl = scoreEl;
    }
  }

  function renderHistory() {
    bestScore = 0;
    bestScoreEl = null;
    log.innerHTML = "";
    for (const key of state.guesses) {
      const f = FILMS.find((x) => x.key === key);
      if (!f) continue;
      addRow(f, scan(f, target));
    }
    refreshProgress();
  }

  function setMode(next: "daily" | "practice") {
    if (next === mode) return;
    if (next === "practice") {
      beginPractice();
    } else {
      mode = "daily";
      tabs.set(mode);
      target = dailyTarget;
      state = normalizeState(loadState(game.id, day), validFilm);
      standfirst.innerHTML = DAILY_COPY;
      resetBoard();
      renderHistory();
      if (finished()) showEnd();
    }
  }

  /** Deal a fresh random film. Used both for the tab and the "next" button. */
  function beginPractice() {
    mode = "practice";
    tabs.set(mode);
    target = randomTarget([dailyTarget, target]);
    state = { guesses: [], result: null };
    standfirst.innerHTML = "Practice — a random film. Unlimited rounds; nothing here touches your streak or the almanac.";
    resetBoard();
    refreshProgress();
    ac.input.focus();
  }

  function showEnd() {
    ac.input.disabled = true;
    stampBtn.disabled = true;
    const daily = mode === "daily";
    endArea.innerHTML = "";
    endArea.appendChild(renderEndCard({
      ui: game,
      won: state.result === "win",
      targetName: filmLabel(target),
      targetBlurb: target.blurb,
      targetUrl: primaryUrl(target),
      sourceLabel: imdbUrl(target) ? "IMDb" : "Wikipedia",
      sources: filmSources(target),
      spec: [
        { label: "Subgenre", value: target.subgenre },
        { label: "Threat", value: target.antagonists.join(", ") },
        { label: "Setting", value: target.setting },
        { label: "Locations", value: target.locations.join(", ") || "Unknown" },
        { label: "Decade", value: `${target.decade}s` },
        ...(target.directors.length ? [{ label: "Director", value: target.directors.join(", ") }] : []),
      ],
      countLabel: daily ? `No. ${puzzleNumber()} · ${state.guesses.length}/${MAX_GUESSES}` : `Practice · ${state.guesses.length}/${MAX_GUESSES}`,
      share: daily ? () => shareText(state, target) : undefined,
      replay: daily ? undefined : { label: "Next film", onClick: () => beginPractice() },
    }));
  }

  function submitGuess(value: string) {
    if (finished()) return;
    const q = value.trim().toLowerCase();
    const f =
      FILMS.find((x) => x.key === value.trim()) ??
      FILMS.find((x) => x.title.toLowerCase() === q) ??
      FILMS.find((x) => filmLabel(x).toLowerCase() === q);
    if (!f) return;
    if (state.guesses.includes(f.key)) {
      toast("Already scanned that film");
      return;
    }
    state.guesses.push(f.key);
    if (mode === "daily") saveState(game.id, day, state);
    addRow(f, scan(f, target));
    refreshProgress();
    ac.input.value = "";
    const ended = f === target || state.guesses.length >= MAX_GUESSES;
    if (ended) {
      state.result = f === target ? "win" : "lose";
      if (mode === "daily") {
        saveState(game.id, day, state);
        recordResult(game.id, day, state.result === "win", state.guesses.length);
      }
      showEnd();
    }
  }

  renderHistory();
  if (finished()) showEnd();
}
