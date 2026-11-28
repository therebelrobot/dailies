import { formatCountdown, msUntilNext, puzzleNumber } from "./daily";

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
  onStats: () => void;
  onHelp: () => void;
}

export function renderHeader(o: HeaderOpts): HTMLElement {
  const h = el("header", "site-header");
  h.innerHTML = `
    <a class="header-home" href="${o.homeHref}" title="All dailies">${o.emoji}</a>
    <div class="header-title">
      <span class="header-label">${o.label}</span>
      <span class="header-puzzle">Puzzle #${puzzleNumber()}</span>
    </div>
    <div class="header-actions">
      <button class="icon-btn" data-action="help" title="How to play">?</button>
      <button class="icon-btn" data-action="stats" title="Statistics">📊</button>
    </div>`;
  h.querySelector('[data-action="help"]')!.addEventListener("click", o.onHelp);
  h.querySelector('[data-action="stats"]')!.addEventListener("click", o.onStats);
  o.parent.dataset.theme = o.theme;
  o.parent.appendChild(h);
  return h;
}

/** Live countdown to the next daily. Returns a stop function. */
export function startCountdown(node: HTMLElement): () => void {
  const tick = () => {
    node.textContent = formatCountdown(msUntilNext());
  };
  tick();
  const t = setInterval(tick, 1000);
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
