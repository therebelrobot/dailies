import { SCENES, type Scene } from "../data/whodies";
import { pickFor, dayIndex, puzzleNumber } from "../engine/daily";
import { loadState, saveState, type DayState } from "../engine/state";
import { loadStats, recordResult, type GameStats } from "../engine/stats";
import { createAutocomplete } from "../engine/autocomplete";
import { el, renderHeader, openModal, toast } from "../engine/shell";
import { GAMES } from "../engine/games";
import { renderStatsModal, renderHelpModal, renderEndCard } from "./shared";

const MAX_GUESSES = 6;
const game = GAMES[1];

/** Death slot for a character index: 1-4, or 0 if survivor. */
function fateOf(scene: Scene, charIdx: number): number {
  const i = scene.order.indexOf(charIdx);
  return i === -1 ? 0 : i + 1;
}

const FATE_EMOJI = ["🌿", "🪦", "🪦", "🪦", "🪦"];
const FATE_LABEL = ["Survives", "Dies 1st", "Dies 2nd", "Dies 3rd", "Dies 4th"];

function shareText(state: DayState, scene: Scene): string {
  const n = state.guesses.length;
  const lines = [
    `🔪 Who Dies? #${puzzleNumber()} ${state.result === "win" ? n : "X"}/${MAX_GUESSES}`,
    `“${scene.title}”`,
  ];
  for (const name of state.guesses) {
    const idx = scene.chars.findIndex((c) => c.name === name);
    const fate = fateOf(scene, idx);
    if (state.result === "win" && name === state.guesses[state.guesses.length - 1] && fate === 1) {
      lines.push("🎯");
    } else {
      lines.push(`${FATE_EMOJI[fate]}${fate === 0 ? "" : fate}`);
    }
  }
  return lines.join("\n");
}

export function renderWhoDies(root: HTMLElement) {
  const day = dayIndex();
  const scene = pickFor(SCENES, day, "whodies");
  const state = loadState(game.id, day);
  const stats: GameStats = loadStats(game.id);

  root.innerHTML = "";
  const wrap = el("div", "game-wrap");

  renderHeader({ parent: root, homeHref: "/", label: game.title, emoji: game.emoji, theme: "horror", onHelp: () => openModal(`How to play ${game.title}`, renderHelpModal("whodies")), onStats: () => openModal("Statistics", renderStatsModal(stats, MAX_GUESSES)) });

  const intro = el("p", "intro", game.tagline);
  wrap.appendChild(intro);

  const sceneCard = el("div", "scene-card");
  sceneCard.appendChild(el("h2", "scene-title", `“${scene.title}”`));
  sceneCard.appendChild(el("p", "scene-setting", scene.setting));
  wrap.appendChild(sceneCard);

  const castLabel = el("div", "cast-label", "THE CAST — guess a name to reveal their fate");
  wrap.appendChild(castLabel);

  const cast = el("div", "cast");
  scene.chars.forEach((c, i) => {
    const card = el("div", "char-card", `<b>${c.name}</b><span>${c.role}</span><span class="fate" data-fate="${i}"></span>`);
    cast.appendChild(card);
  });
  wrap.appendChild(cast);

  const ac = createAutocomplete(
    scene.chars.map((c) => ({ value: c.name, label: c.name, hint: c.role })),
    (value) => submitGuess(value),
  );
  const inputWrap = el("div", "input-row");
  inputWrap.appendChild(ac.root);
  wrap.appendChild(inputWrap);

  const endArea = el("div", "end-area");
  wrap.appendChild(endArea);
  root.appendChild(wrap);

  const finished = () => state.result !== null;

  function applyFate(name: string, target?: HTMLElement) {
    const idx = scene.chars.findIndex((c) => c.name === name);
    const fate = fateOf(scene, idx);
    const card = target ?? cast.querySelector(`[data-fate="${idx}"]`)!.parentElement!;
    card.classList.add("guessed", fate === 0 ? "survivor" : fate === 1 ? "first" : "victim");
    const fateEl = card.querySelector(".fate")!;
    fateEl.textContent = `${FATE_EMOJI[fate]} ${FATE_LABEL[fate]}`;
  }

  function showEnd() {
    ac.input.disabled = true;
    // reveal every unguessed character's fate
    scene.chars.forEach((c) => {
      if (!state.guesses.includes(c.name)) applyFate(c.name);
    });
    const orderLine = scene.order
      .map((idx, i) => `${i + 1}. ${scene.chars[idx].name}`)
      .join(" → ");
    endArea.innerHTML = "";
    endArea.appendChild(renderEndCard({
      ui: game,
      won: state.result === "win",
      targetName: scene.chars[scene.order[0]].name,
      targetBlurb: scene.epilogue,
      reveal: `Death order: ${orderLine} · Survivor: ${scene.chars.find((_, i) => !scene.order.includes(i))!.name}`,
      state,
      max: MAX_GUESSES,
      share: () => shareText(state, scene),
    }));
  }

  function submitGuess(value: string) {
    if (finished()) return;
    if (state.guesses.includes(value)) {
      toast("Already scanned that character");
      return;
    }
    state.guesses.push(value);
    saveState(game.id, day, state);
    applyFate(value);
    const idx = scene.chars.findIndex((c) => c.name === value);
    if (fateOf(scene, idx) === 1) {
      state.result = "win";
      saveState(game.id, day, state);
      recordResult(game.id, day, true, state.guesses.length);
      showEnd();
    } else if (state.guesses.length >= MAX_GUESSES) {
      state.result = "lose";
      saveState(game.id, day, state);
      recordResult(game.id, day, false, state.guesses.length);
      showEnd();
    }
  }

  // restore history
  for (const name of state.guesses) applyFate(name);
  if (finished()) showEnd();
}
