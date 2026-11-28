import { GAMES } from "./engine/games";
import { el, renderHeader } from "./engine/shell";
import { puzzleNumber } from "./engine/daily";
import { loadStats } from "./engine/stats";

export function renderLanding(root: HTMLElement) {
  renderHeader({ parent: root, homeHref: "/", label: "Dailies", emoji: "🎲", theme: "neutral", onStats: () => {}, onHelp: () => {} });

  const wrap = el("div", "landing-wrap");
  wrap.appendChild(el("p", "intro", "Two daily guessing games. One shared engine. Pick your poison:"));
  wrap.appendChild(el("p", "landing-puzzle", `Puzzle #${puzzleNumber()} · resets at midnight UTC`));

  const grid = el("div", "landing-grid");
  for (const g of GAMES) {
    const s = loadStats(g.id);
    const card = el<HTMLAnchorElement>("a", `game-card card-${g.id}`, `
      <span class="card-emoji">${g.emoji}</span>
      <span class="card-title">${g.title}</span>
      <span class="card-tagline">${g.tagline}</span>
      <span class="card-meta">${s.played ? `${s.played} played · ${s.streak} streak` : "not played yet"}</span>
    `);
    card.href = g.path;
    grid.appendChild(card);
  }
  wrap.appendChild(grid);
  root.appendChild(wrap);
}
