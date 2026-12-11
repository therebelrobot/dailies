import { el, startCountdown, copyToClipboard, toast } from "../engine/shell";
import type { GameStats } from "../engine/stats";
import type { DayState } from "../engine/state";
import type { GameUi } from "../engine/games";

/**
 * Drop guesses that no longer resolve (a stale stored state — e.g. from a
 * build whose data changed), and un-finish a day whose history is empty.
 * Keeps a saved day from rendering blank or locking the board.
 */
export function normalizeState(s: DayState, valid: (key: string) => boolean): DayState {
  const guesses = (s.guesses ?? []).filter((g) => typeof g === "string" && valid(g));
  if (guesses.length !== (s.guesses ?? []).length) return { guesses, result: null };
  if (s.result && guesses.length === 0) return { guesses: [], result: null };
  return { guesses, result: s.result ?? null };
}

export type StampState = "hit" | "partial" | "miss";

const GLYPH: Record<StampState, string> = { hit: "●", partial: "◐", miss: "○" };

export interface SourceLink {
  label: string;
  url: string;
  title?: string;
}

/** A row of external source links, e.g. "Wikipedia ↗ · IMDb ↗". */
export function sourceList(links: SourceLink[]): HTMLElement {
  const wrap = el("span", "src-list");
  links.forEach((l, i) => {
    if (i) wrap.appendChild(el("span", "src-sep", " · "));
    const a = el<HTMLAnchorElement>("a", "", `${l.label} ↗`);
    a.href = l.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    if (l.title) a.title = l.title;
    wrap.appendChild(a);
  });
  return wrap;
}

/** One attribute stamp. Colour + glyph + text, so state never rides on colour alone. */
export function stampChip(label: string, value: string, state: StampState): HTMLElement {
  const n = el("span", "stampchip", `<span class="g">${GLYPH[state]}</span><b>${label}</b> ${value}`);
  n.dataset.s = state;
  return n;
}

/** Punch-card attempts tracker. */
export function punchCard(max: number): { root: HTMLElement; set: (used: number) => void } {
  const root = el("div", "punchcard");
  const set = (used: number) => {
    root.innerHTML =
      Array.from({ length: max }, (_, i) => `<span class="hole ${i < used ? "done" : ""}"></span>`).join("") +
      `<small>${used} of ${max} attempts</small>`;
  };
  set(0);
  return { root, set };
}

/** Convergence meter: how close the best guess so far is. */
export function converge(): { root: HTMLElement; set: (pct: number) => void } {
  const root = el("div", "converge", `<span>Convergence</span><span class="bar"><i></i></span><b>0%</b>`);
  const bar = root.querySelector<HTMLElement>("i")!;
  const pct = root.querySelector<HTMLElement>("b")!;
  return {
    root,
    set: (p) => {
      bar.style.width = `${p}%`;
      pct.textContent = `${p}%`;
    },
  };
}

/** Daily / Practice edition tabs. */
export function editionTabs(o: { onDaily: () => void; onPractice: () => void }): {
  root: HTMLElement;
  set: (mode: "daily" | "practice") => void;
} {
  const root = el("div", "edition-tabs");
  const daily = el<HTMLButtonElement>("button", "tab", "★ Today's Edition");
  const practice = el<HTMLButtonElement>("button", "tab practice", "🎲 Practice");
  daily.type = "button";
  practice.type = "button";
  daily.addEventListener("click", o.onDaily);
  practice.addEventListener("click", o.onPractice);
  root.append(daily, practice);
  const set = (mode: "daily" | "practice") => {
    daily.setAttribute("aria-selected", String(mode === "daily"));
    practice.setAttribute("aria-selected", String(mode === "practice"));
  };
  set("daily");
  return { root, set };
}

export function renderStatsModal(stats: GameStats, max: number): HTMLElement {
  const box = el("div", "stats-box");
  const top = el("div", "almanac");
  const cells: [string, string][] = [
    ["Played", String(stats.played)],
    ["Win rate", stats.played ? `${Math.round((stats.wins / stats.played) * 100)}%` : "—"],
    ["Streak", String(stats.streak)],
    ["Best", String(stats.best)],
  ];
  for (const [label, value] of cells) {
    top.appendChild(el("div", "cell", `<b>${value}</b><span>${label}</span>`));
  }
  box.appendChild(top);

  box.appendChild(el("h3", "almanac-sub", "Guess distribution"));
  const dist = el("div", "dist");
  for (let i = 1; i <= max; i++) {
    const n = stats.dist[i] ?? 0;
    const pct = stats.wins ? Math.round((n / stats.wins) * 100) : 0;
    dist.appendChild(
      el("div", "drow", `<span class="lab">${i}</span><span class="track"><i style="width:${Math.max(pct, 3)}%"></i></span><span class="cnt">${n}</span>`),
    );
  }
  box.appendChild(dist);
  box.appendChild(el("p", "almanac-note", "Practice rounds never touch the almanac. Your record stays on this device."));
  return box;
}

const SWATCHES = `
  <div class="swatches">
    <span class="stampchip" data-s="hit"><span class="g">●</span> Exact match</span>
    <span class="stampchip" data-s="partial"><span class="g">◐</span> Close — a shared era, a neighbouring value</span>
    <span class="stampchip" data-s="miss"><span class="g">○</span> Unrelated</span>
  </div>`;

export function renderHelpModal(gameId: string): HTMLElement {
  const body = el("div", "help-body");
  if (gameId === "exobiology") {
    body.innerHTML = `
      <p>Scan the daily lifeform in <b>ten attempts</b>. After each guess you get stamped on five attributes:</p>
      <ul>
        <li><b>Species</b> — the biology</li>
        <li><b>Affiliation</b> — who they answer to</li>
        <li><b>Quadrant</b> — where they hail from</li>
        <li><b>Era</b> — the series they appear in (overlap, not all-or-nothing)</li>
        <li><b>Trait</b> — the single word that sums them up</li>
      </ul>
      ${SWATCHES}
      <p>Score is the weighted overlap; <b>100%</b> is the specimen itself. Guessing <b>Worf</b> against <b>Spock</b> pulls you close — two Starfleet officers a quadrant apart. Guessing <b>Quark</b> against Spock sends you nowhere.</p>
      <p><b>Practice:</b> the 🎲 tab deals a random specimen. Unlimited rounds — it never touches your streak or the almanac.</p>
      <p>Answers are drawn from characters with <b>more than two appearances</b>. One- and two-episode guests are still in the roster and fair game to guess — you just won't have to recall one to win.</p>
      <div class="help-box">📖 <b>Study as you play.</b> Every guess and every hint links to Memory Alpha — click a name to read the source behind the stamp.</div>`;
  } else {
    body.innerHTML = `
      <p>Every day hides one horror film. Guess any film and the game scores how close its <b>genre DNA</b> is to the answer, across five traits:</p>
      <ul>
        <li><b>Subgenre</b> — slasher, haunting, possession, creature, body, folk, giallo…</li>
        <li><b>Threat</b> — what the film is afraid of: human, ghost, demon, creature, cult, a possessed object… Several can apply. Yellow if any threat overlaps, green if the lists match exactly.</li>
        <li><b>Setting</b> — house, woods, space, small town, institution…</li>
        <li><b>Locations</b> — countries where the film was shot. Yellow if any country overlaps, green if the lists match exactly.</li>
        <li><b>Decade</b> — when it was made</li>
      </ul>
      ${SWATCHES}
      <p>Score is the weighted overlap; <b>100%</b> is the film itself. Guessing <i>Halloween</i> when the answer is <i>Friday the 13th</i> stamps high — both American slashers in the wilderness. Guessing <i>Alien</i> against it sends you to space. Some older films have no recorded filming countries; those show <b>Unknown</b>.</p>
      <p><b>Practice:</b> the 🎲 tab deals a random film. Unlimited rounds — it never touches your streak or the almanac.</p>
      <div class="help-box">📖 <b>Learn the genre as you play.</b> Every guess and the answer card link to IMDb and Wikipedia; the wider canon is catalogued on the Horror Film Wiki.</div>`;
  }
  return body;
}

export interface EndCardOpts {
  ui: GameUi;
  won: boolean;
  targetName: string;
  targetBlurb: string;
  /** Source page (e.g. Memory Alpha) for the answer, so the game teaches. */
  targetUrl?: string;
  /** Name of the source site, used in the link copy. Defaults to "Memory Alpha". */
  sourceLabel?: string;
  /** Extra reading links shown under the answer (e.g. Wikipedia + IMDb). */
  sources?: SourceLink[];
  /** The answer's attributes, as a ruled specimen card. */
  spec: { label: string; value: string }[];
  /** e.g. "No. 1063 · 4/6" (daily) or "Practice · 4/6". */
  countLabel: string;
  /** When set, the Share button is shown. Daily only. */
  share?: () => string;
  /** When set, the daily countdown is replaced by a "play again" button. */
  replay?: { label: string; onClick: () => void };
}

export function renderEndCard(o: EndCardOpts): HTMLElement {
  const card = el("div", "frontpage");
  const source = o.sourceLabel ?? "Memory Alpha";

  card.appendChild(el("div", "kicker", o.won ? "🎯 Identified" : "💀 Out of ink"));

  const answer = el("h2", "");
  if (o.targetUrl) {
    const a = el<HTMLAnchorElement>("a", "", o.targetName);
    a.href = o.targetUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = `Read ${o.targetName} on ${source}`;
    answer.appendChild(a);
  } else {
    answer.textContent = o.targetName;
  }
  card.appendChild(answer);

  card.appendChild(el("p", "lede", o.targetBlurb));

  const spec = el("div", "speccard");
  for (const row of o.spec) {
    spec.appendChild(el("div", "srow", `<span class="k">${row.label}</span><span class="v">${row.value}</span>`));
  }
  card.appendChild(spec);

  if (o.sources?.length) {
    const src = el("p", "src", "Full story: ");
    src.appendChild(sourceList(o.sources));
    card.appendChild(src);
  } else if (o.targetUrl) {
    card.appendChild(
      el("p", "src", `Full story: <a href="${o.targetUrl}" target="_blank" rel="noopener noreferrer">${source} ↗</a>`),
    );
  }

  const actions = el("div", "actions");
  const share = o.share;
  if (share) {
    const shareBtn = el<HTMLButtonElement>("button", "btn-stamp", "Share");
    shareBtn.type = "button";
    shareBtn.addEventListener("click", async () => {
      await copyToClipboard(share());
      toast("Copied to clipboard");
    });
    actions.appendChild(shareBtn);
  }
  if (o.replay) {
    const again = el<HTMLButtonElement>("button", "btn-stamp", o.replay.label);
    again.type = "button";
    again.addEventListener("click", o.replay.onClick);
    actions.appendChild(again);
  }
  if (actions.childElementCount) card.appendChild(actions);

  if (share) {
    const tear = el("div", "tear");
    tear.appendChild(el("span", "share", share()));
    tear.appendChild(el("small", "", "— cut here —<br>copies the result"));
    card.appendChild(tear);
  }

  card.appendChild(el("p", "end-count", o.countLabel));

  if (o.replay) {
    card.appendChild(el("p", "countdown", "Practice rounds don't count toward your streak."));
  } else {
    const next = el("p", "countdown", "Next edition in ");
    const cd = el("b", "");
    next.appendChild(cd);
    card.appendChild(next);
    startCountdown(cd);
  }

  return card;
}
