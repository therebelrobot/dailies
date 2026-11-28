import { el, startCountdown, copyToClipboard, toast } from "../engine/shell";
import { puzzleNumber } from "../engine/daily";
import type { GameStats } from "../engine/stats";
import type { DayState } from "../engine/state";
import type { GameUi } from "../engine/games";

export function renderStatsModal(stats: GameStats, max: number): HTMLElement {
  const box = el("div", "stats-box");
  const top = el("div", "stats-top");
  const cells: [string, string][] = [
    ["Played", String(stats.played)],
    ["Win %", stats.played ? `${Math.round((stats.wins / stats.played) * 100)}%` : "—"],
    ["Streak", String(stats.streak)],
    ["Best", String(stats.best)],
  ];
  for (const [label, value] of cells) {
    const c = el("div", "stat-cell", `<b>${value}</b><span>${label}</span>`);
    top.appendChild(c);
  }
  box.appendChild(top);

  const distTitle = el("h3", "stats-sub", "Guess distribution");
  box.appendChild(distTitle);
  const dist = el("div", "dist");
  for (let i = 1; i <= max; i++) {
    const n = stats.dist[i] ?? 0;
    const pct = stats.wins ? Math.round((n / stats.wins) * 100) : 0;
    const row = el("div", "dist-row", `<span>${i}</span><div class="dist-bar" style="width:${Math.max(pct, 8)}%"><b>${n}</b></div>`);
    dist.appendChild(row);
  }
  box.appendChild(dist);
  return box;
}

export function renderHelpModal(gameId: string): HTMLElement {
  const body = el("div", "help-body");
  if (gameId === "exobiology") {
    body.innerHTML = `
      <p>Scan the daily lifeform in <b>6 attempts</b>. After each guess you get feedback on five attributes:</p>
      <ul>
        <li><b>Species</b> 🟩 exact match</li>
        <li><b>Affiliation</b> 🟩 exact match</li>
        <li><b>Quadrant</b> 🟩 exact match</li>
        <li><b>Era</b> 🟩 strong overlap / 🟨 partial / ⬛ none</li>
        <li><b>Trait</b> 🟩 exact match</li>
      </ul>
      <p>Score is the weighted overlap. 100% is the specimen itself.</p>
      <p><b>Examples:</b> guessing Worf against Spock (both Starfleet-era, telepath-adjacent) pulls you close. Guessing Quark against Spock sends you nowhere.</p>`;
  } else {
    body.innerHTML = `
      <p>Five characters. One survivor. The first to die is the answer.</p>
      <p>You have <b>6 guesses</b>. Each guess reveals that character's fate:</p>
      <ul>
        <li>🪦 Dies 1st / 2nd / 3rd / 4th</li>
        <li>🌿 Survives</li>
      </ul>
      <p>Win by naming the <b>first to die</b>. Every wrong guess narrows it down — the fifth character's fate is deduced from the other four.</p>`;
  }
  return body;
}

export interface EndCardOpts {
  ui: GameUi;
  won: boolean;
  targetName: string;
  targetBlurb: string;
  reveal: string;
  state: DayState;
  max: number;
  share: () => string;
}

export function renderEndCard(o: EndCardOpts): HTMLElement {
  const card = el("div", "end-card");
  const resultWord = o.won ? "Correct" : "Out of guesses";
  card.appendChild(el("h2", "end-title", o.won ? `🎯 ${resultWord}` : `💀 ${resultWord}`));
  card.appendChild(el("p", "end-answer", `<b>${o.targetName}</b>`));
  card.appendChild(el("p", "end-blurb", o.targetBlurb));
  card.appendChild(el("p", "end-reveal", o.reveal));
  card.appendChild(el("p", "end-count", `Puzzle #${puzzleNumber()} · ${o.state.guesses.length}/${o.max}`));

  const row = el("div", "end-actions");
  const shareBtn = el("button", "btn btn-share", "Share result");
  shareBtn.addEventListener("click", async () => {
    await copyToClipboard(o.share());
    toast("Copied to clipboard");
  });
  row.appendChild(shareBtn);
  card.appendChild(row);

  const next = el("p", "next-puzzle", "Next puzzle in ");
  const cd = el("span", "countdown");
  next.appendChild(cd);
  card.appendChild(next);
  startCountdown(cd);

  return card;
}
