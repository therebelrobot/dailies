import { ENTITIES, type TrekEntity } from "../data/exobiology";
import { pickFor, dayIndex, puzzleNumber } from "../engine/daily";
import { loadState, saveState, type DayState } from "../engine/state";
import { loadStats, recordResult } from "../engine/stats";
import { createAutocomplete, type AcItem } from "../engine/autocomplete";
import { el, renderHeader, openModal, toast } from "../engine/shell";
import { GAMES } from "../engine/games";
import { renderStatsModal, renderHelpModal, renderEndCard } from "./shared";

const MAX_GUESSES = 6;
const game = GAMES[0];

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
}));

function chip(label: string, value: string, state: "hit" | "partial" | "miss"): HTMLElement {
  const c = el("span", `chip chip-${state}`, `<b>${label}</b> ${value}`);
  return c;
}

function guessRow(guess: TrekEntity, s: ScanResult): HTMLElement {
  const row = el("div", "guess-row");
  const name = el("span", "guess-name", guess.name);
  row.appendChild(name);
  const chips = el("div", "chips");
  chips.appendChild(chip("Species", guess.species, s.species ? "hit" : "miss"));
  chips.appendChild(chip("Affiliation", guess.aff, s.aff ? "hit" : "miss"));
  chips.appendChild(chip("Quadrant", guess.quad, s.quad ? "hit" : "miss"));
  const eraState = s.eraRatio >= 0.6 ? "hit" : s.eraRatio > 0 ? "partial" : "miss";
  chips.appendChild(chip("Era", guess.eras.join(", "), eraState));
  chips.appendChild(chip("Trait", guess.trait, s.trait ? "hit" : "miss"));
  row.appendChild(chips);
  row.appendChild(el("span", "guess-score", `${s.score}%`));
  return row;
}

function shareText(state: DayState, target: TrekEntity): string {
  const lines = [`🛰 Exobiology #${puzzleNumber()} ${state.result === "win" ? state.guesses.length : "X"}/${MAX_GUESSES}`];
  for (const name of state.guesses) {
    const g = ENTITIES.find((e) => e.name === name)!;
    if (g === target) {
      lines.push("🟩🟩🟩🟩🟩");
      continue;
    }
    const s = scan(g, target);
    const era = s.eraRatio >= 0.6 ? "🟩" : s.eraRatio > 0 ? "🟨" : "⬛";
    lines.push(`${s.species ? "🟩" : "⬛"}${s.aff ? "🟩" : "⬛"}${s.quad ? "🟩" : "⬛"}${era}${s.trait ? "🟩" : "⬛"}`);
  }
  return lines.join("\n");
}

export function renderExobiology(root: HTMLElement) {
  const day = dayIndex();
  const target = pickFor(ENTITIES, day, "exobiology");
  const state = loadState(game.id, day);
  const stats = loadStats(game.id);

  root.innerHTML = "";
  const wrap = el("div", "game-wrap");

  renderHeader({ parent: root, homeHref: "/", label: game.title, emoji: game.emoji, theme: "trek", onHelp: () => openModal(`How to play ${game.title}`, renderHelpModal("exobiology")), onStats: () => openModal("Statistics", renderStatsModal(stats, MAX_GUESSES)) });
  const intro = el("p", "intro", game.tagline);
  wrap.appendChild(intro);

  const scanLabel = el("div", "scan-label", "SPECIMEN SCAN — 5 attributes, 6 attempts");
  wrap.appendChild(scanLabel);

  const log = el("div", "guess-log");
  wrap.appendChild(log);

  const ac = createAutocomplete(AC_ITEMS, (value) => submitGuess(value));
  const inputWrap = el("div", "input-row");
  inputWrap.appendChild(ac.root);
  wrap.appendChild(inputWrap);

  const endArea = el("div", "end-area");
  wrap.appendChild(endArea);
  root.appendChild(wrap);

  const finished = () => state.result !== null;

  function renderHistory() {
    log.innerHTML = "";
    for (const name of state.guesses) {
      const g = ENTITIES.find((e) => e.name === name)!;
      log.appendChild(guessRow(g, g === target ? { species: true, aff: true, quad: true, eraRatio: 1, trait: true, score: 100 } : scan(g, target)));
    }
  }

  function finish(won: boolean) {
    state.result = won ? "win" : "lose";
    saveState(game.id, day, state);
    recordResult(game.id, day, won, state.guesses.length);
    showEnd();
  }

  function showEnd() {
    ac.input.disabled = true;
    endArea.innerHTML = "";
    endArea.appendChild(renderEndCard({
      ui: game,
      won: state.result === "win",
      targetName: target.name,
      targetBlurb: target.blurb,
      reveal: `Species: ${target.species} · Affiliation: ${target.aff} · Quadrant: ${target.quad} · Era: ${target.eras.join("/")} · Trait: ${target.trait}`,
      state,
      max: MAX_GUESSES,
      share: () => shareText(state, target),
    }));
  }

  function submitGuess(value: string) {
    if (finished()) return;
    if (state.guesses.includes(value)) {
      toast("Already scanned that specimen");
      return;
    }
    const g = ENTITIES.find((e) => e.name === value);
    if (!g) return;
    const s = scan(g, target);
    state.guesses.push(value);
    saveState(game.id, day, state);
    log.appendChild(guessRow(g, s));
    if (g === target) {
      finish(true);
    } else if (state.guesses.length >= MAX_GUESSES) {
      finish(false);
    }
  }

  renderHistory();
  if (finished()) showEnd();
}
