import { ENTITIES, ERA_META, memoryAlphaUrl, type TrekEntity } from "../data/exobiology";
import { APPEARANCES } from "../data/exobiology-appearances";
import { pickFor, dayIndex, puzzleNumber } from "../engine/daily";
import { loadState, saveState, type DayState } from "../engine/state";
import { loadStats, recordResult } from "../engine/stats";
import { createAutocomplete, type AcItem } from "../engine/autocomplete";
import { el, renderHeader, openModal, toast } from "../engine/shell";
import { GAMES } from "../engine/games";
import { renderSubmissionModule } from "../submissions";
import { renderStatsModal, renderHelpModal, renderEndCard, stampChip, punchCard, converge, editionTabs, normalizeState, type StampState } from "./shared";

const MAX_GUESSES = 10;
const game = GAMES.find((g) => g.id === "exobiology")!;

const validEntity = (name: string) => ENTITIES.some((e) => e.name === name);

/**
 * Guests with two or fewer Memory Alpha appearances stay in the autocomplete
 * (they are fair guesses), but are never the daily specimen or a practice deal.
 * The full ENTITIES list remains the guessing vocabulary.
 */
export function dailyPool(): TrekEntity[] {
  return ENTITIES.filter((e) => (APPEARANCES[e.name] ?? 0) > 2);
}

export interface ScanResult {
  species: boolean;
  aff: boolean;
  quad: boolean;
  eraRatio: number;
  trait: boolean;
  score: number;
}

export function scan(guess: TrekEntity, target: TrekEntity): ScanResult {
  const species = guess.species === target.species;
  const aff = guess.aff === target.aff;
  const quad = guess.quad === target.quad;
  const shared = guess.eras.filter((e) => target.eras.includes(e)).length;
  const union = new Set([...guess.eras, ...target.eras]).size;
  const eraRatio = union === 0 ? 0 : shared / union;
  const trait = guess.trait === target.trait;
  const raw = (species ? 35 : 0) + (aff ? 25 : 0) + (quad ? 15 : 0) +
    Math.round(eraRatio * 15) + (trait ? 10 : 0);
  const score = guess === target ? 100 : Math.min(raw, 99);
  return { species, aff, quad, eraRatio, trait, score };
}

const AC_ITEMS: AcItem[] = ENTITIES.map((e) => ({
  value: e.name,
  label: e.name,
  hint: e.species,
  url: memoryAlphaUrl(e),
}));

function guessRow(guess: TrekEntity, s: ScanResult): { row: HTMLElement; scoreEl: HTMLElement } {
  const row = el("div", "grow");
  const head = el("div", "ghead");
  const left = el("span", "");
  const name = el<HTMLAnchorElement>("a", "gname", guess.name);
  name.href = memoryAlphaUrl(guess);
  name.target = "_blank";
  name.rel = "noopener noreferrer";
  name.title = `Read ${guess.name} on Memory Alpha`;
  left.appendChild(name);
  left.appendChild(el("span", "cands", "↗ Memory Alpha"));
  head.appendChild(left);
  const scoreEl = el("span", "gscore", `${s.score}%`);
  head.appendChild(scoreEl);
  row.appendChild(head);

  const chips = el("div", "chips");
  chips.appendChild(stampChip("Species", guess.species, s.species ? "hit" : "miss"));
  chips.appendChild(stampChip("Affiliation", guess.aff, s.aff ? "hit" : "miss"));
  chips.appendChild(stampChip("Quadrant", guess.quad, s.quad ? "hit" : "miss"));
  const eraState: StampState = s.eraRatio >= 0.6 ? "hit" : s.eraRatio > 0 ? "partial" : "miss";
  const eraChip = stampChip("Era", guess.eras.join(", "), eraState);
  eraChip.title = guess.eras.map((c) => ERA_META[c]?.name ?? c).join(", ");
  chips.appendChild(eraChip);
  chips.appendChild(stampChip("Trait", guess.trait, s.trait ? "hit" : "miss"));
  row.appendChild(chips);
  return { row, scoreEl };
}

function shareText(state: DayState, target: TrekEntity): string {
  const won = state.result === "win";
  const tries = state.guesses.length;
  const lines = [
    `🛰 Exobiology No. ${puzzleNumber()}`,
    won ? `I got it in ${tries} ${tries === 1 ? "try" : "tries"}!` : "I was stumped by today's lifeform.",
  ];
  // A loss can run to ten rows; keep the grid compact and show only the last few.
  const shown = won ? state.guesses : state.guesses.slice(-5);
  for (const name of shown) {
    const g = ENTITIES.find((e) => e.name === name)!;
    if (g === target) {
      lines.push("🟩🟩🟩🟩🟩");
      continue;
    }
    const s = scan(g, target);
    const era = s.eraRatio >= 0.6 ? "🟩" : s.eraRatio > 0 ? "🟨" : "⬛";
    lines.push(`${s.species ? "🟩" : "⬛"}${s.aff ? "🟩" : "⬛"}${s.quad ? "🟩" : "⬛"}${era}${s.trait ? "🟩" : "⬛"}`);
  }
  lines.push("", `Play today's puzzle: ${window.location.origin}${game.path}`);
  return lines.join("\n");
}

/** A random specimen, avoiding the given entities where possible. */
function randomTarget(exclude: TrekEntity[]): TrekEntity {
  const pool = dailyPool().filter((e) => !exclude.includes(e));
  const list = pool.length ? pool : dailyPool();
  return list[Math.floor(Math.random() * list.length)];
}

export function renderExobiology(root: HTMLElement) {
  const day = dayIndex();
  const dailyTarget = pickFor(dailyPool(), day, "exobiology");
  const stats = loadStats(game.id);

  let mode: "daily" | "practice" = "daily";
  let target = dailyTarget;
  let state: DayState = normalizeState(loadState(game.id, day), validEntity);
  let bestScore = 0;
  let bestScoreEl: HTMLElement | null = null;

  root.innerHTML = "";
  const wrap = el("div", "game-wrap");

  renderHeader({
    parent: root,
    homeHref: "/",
    label: game.title,
    emoji: game.emoji,
    theme: "trek",
    onHelp: () => openModal(`How to play ${game.title}`, renderHelpModal("exobiology")),
    onStats: () => openModal("The Almanac", renderStatsModal(stats, MAX_GUESSES)),
  });

  const tabs = editionTabs({ onDaily: () => setMode("daily"), onPractice: () => setMode("practice") });
  wrap.appendChild(tabs.root);

  const standfirst = el("p", "standfirst", "Scan the daily lifeform in <b>ten attempts</b>. Every guess is stamped across five traits — species, affiliation, quadrant, era, trait.");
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

  wrap.appendChild(el("p", "hint", "Try Spock, Worf or Quark. Every name links to Memory Alpha."));
  wrap.appendChild(renderSubmissionModule("character"));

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

  function addRow(g: TrekEntity, s: ScanResult) {
    const { row, scoreEl } = guessRow(g, s);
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
    for (const name of state.guesses) {
      const g = ENTITIES.find((e) => e.name === name);
      if (!g) continue;
      addRow(g, g === target ? { species: true, aff: true, quad: true, eraRatio: 1, trait: true, score: 100 } : scan(g, target));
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
      state = normalizeState(loadState(game.id, day), validEntity);
      standfirst.innerHTML = "Scan the daily lifeform in <b>ten attempts</b>. Every guess is stamped across five traits — species, affiliation, quadrant, era, trait.";
      resetBoard();
      renderHistory();
      if (finished()) showEnd();
    }
  }

  /** Deal a fresh random specimen. Used both for the tab and the "next" button. */
  function beginPractice() {
    mode = "practice";
    tabs.set(mode);
    target = randomTarget([dailyTarget, target]);
    state = { guesses: [], result: null };
    standfirst.innerHTML = "Practice — a random specimen. Unlimited rounds; nothing here touches your streak or the almanac.";
    resetBoard();
    refreshProgress();
    ac.input.focus();
  }

  function finish(won: boolean) {
    state.result = won ? "win" : "lose";
    if (mode === "daily") {
      saveState(game.id, day, state);
      recordResult(game.id, day, won, state.guesses.length);
    }
    showEnd();
  }

  function showEnd() {
    ac.input.disabled = true;
    stampBtn.disabled = true;
    const daily = mode === "daily";
    endArea.innerHTML = "";
    endArea.appendChild(renderEndCard({
      ui: game,
      won: state.result === "win",
      targetName: target.name,
      targetBlurb: target.blurb,
      targetUrl: memoryAlphaUrl(target),
      spec: [
        { label: "Species", value: target.species },
        { label: "Affiliation", value: target.aff },
        { label: "Quadrant", value: target.quad },
        { label: "Era", value: target.eras.map((c) => ERA_META[c]?.name ?? c).join(", ") },
        { label: "Trait", value: target.trait },
      ],
      countLabel: daily ? `No. ${puzzleNumber()} · ${state.guesses.length}/${MAX_GUESSES}` : `Practice · ${state.guesses.length}/${MAX_GUESSES}`,
      share: daily ? () => shareText(state, target) : undefined,
      replay: daily ? undefined : { label: "Next specimen", onClick: () => beginPractice() },
    }));
  }

  function submitGuess(value: string) {
    if (finished()) return;
    const q = value.trim().toLowerCase();
    const g = ENTITIES.find((e) => e.name === value.trim()) ?? ENTITIES.find((e) => e.name.toLowerCase() === q);
    if (!g) return;
    if (state.guesses.includes(g.name)) {
      toast("Already scanned that specimen");
      return;
    }
    const s = scan(g, target);
    state.guesses.push(g.name);
    if (mode === "daily") saveState(game.id, day, state);
    addRow(g, s);
    refreshProgress();
    ac.input.value = "";
    if (g === target) {
      finish(true);
    } else if (state.guesses.length >= MAX_GUESSES) {
      finish(false);
    }
  }

  renderHistory();
  if (finished()) showEnd();
}
