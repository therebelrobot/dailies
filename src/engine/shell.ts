import { formatCountdown, msUntilNext, puzzleNumber } from "./daily";
import { applyMode, loadMode, modeIcon, toggleMode } from "./mode";

export function el<T extends HTMLElement = HTMLElement>(
  tag: string,
  cls?: string,
  html?: string,
): T {
  const e = document.createElement(tag) as T;
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

export interface HeaderOpts {
  parent: HTMLElement;
  homeHref: string;
  label: string;
  emoji: string;
  theme: string;
  /** Omit to hide the statistics button (e.g. on the landing page). */
  onStats?: () => void;
  /** Omit to hide the how-to-play button. */
  onHelp?: () => void;
}

export function renderHeader(o: HeaderOpts): HTMLElement {
  document.documentElement.dataset.theme = o.theme;
  applyMode(loadMode());

  const h = el("header", "site-header");
  h.innerHTML = `
    <a class="brand" href="${o.homeHref}" title="All dailies">
      <span class="brand-emoji">${o.emoji}</span>
      <span class="brand-title">${o.label}</span>
    </a>
    <span class="run-no">No. ${puzzleNumber()}</span>
    <div class="header-actions">
      <button class="icon-btn" data-action="mode" title="Switch edition"></button>
      ${o.onHelp ? `<button class="icon-btn" data-action="help" title="How to play">?</button>` : ""}
      ${o.onStats ? `<button class="icon-btn" data-action="stats" title="Statistics">📊</button>` : ""}
    </div>`;

  const modeBtn = h.querySelector<HTMLButtonElement>('[data-action="mode"]')!;
  const paintMode = () => {
    const m = loadMode();
    modeBtn.textContent = modeIcon(m);
    modeBtn.title = m === "night" ? "Day edition" : "Night edition";
  };
  paintMode();
  modeBtn.addEventListener("click", () => {
    toggleMode();
    paintMode();
  });

  if (o.onHelp) h.querySelector('[data-action="help"]')!.addEventListener("click", o.onHelp);
  if (o.onStats) h.querySelector('[data-action="stats"]')!.addEventListener("click", o.onStats);
  o.parent.appendChild(h);
  return h;
}

/**
 * Live countdown to the next daily. Returns a stop function.
 * Stops itself once the node leaves the DOM, so re-rendering the
 * end card (e.g. daily → practice → daily) doesn't leak intervals.
 */
export function startCountdown(node: HTMLElement): () => void {
  const tick = () => {
    node.textContent = formatCountdown(msUntilNext());
  };
  tick();
  const t = setInterval(() => {
    if (!node.isConnected) {
      clearInterval(t);
      return;
    }
    tick();
  }, 1000);
  return () => clearInterval(t);
}

export function openModal(title: string, body: HTMLElement): HTMLElement {
  const backdrop = el("div", "modal-backdrop");
  const box = el("div", "modal");
  box.appendChild(el("h2", "modal-title", title));
  box.appendChild(body);
  const close = el("button", "icon-btn modal-close", "✕");
  close.addEventListener("click", () => backdrop.remove());
  backdrop.addEventListener("click", (ev) => {
    if (ev.target === backdrop) backdrop.remove();
  });
  box.appendChild(close);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  return backdrop;
}

export function toast(msg: string) {
  const t = el("div", "toast", msg);
  document.body.appendChild(t);
  setTimeout(() => t.classList.add("show"));
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 400);
  }, 2200);
}

export function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  // fallback for non-secure contexts
  return new Promise((resolve) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    resolve();
  });
}
