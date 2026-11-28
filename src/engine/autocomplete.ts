/**
 * Lightweight autocomplete input with keyboard navigation.
 * Items: { value: string (canonical name), label: string (display), hint?: string }
 */
export interface AcItem {
  value: string;
  label: string;
  hint?: string;
  /** When set, the row shows a link (e.g. the Memory Alpha source for the hint). */
  url?: string;
}

export function createAutocomplete(
  items: AcItem[],
  onPick: (value: string) => void,
): { input: HTMLInputElement; root: HTMLElement; setItems: (next: AcItem[]) => void } {
  const root = document.createElement("div");
  root.className = "autocomplete";
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Type a guess…";
  input.autocomplete = "off";
  input.spellcheck = false;
  const list = document.createElement("div");
  list.className = "ac-list";
  list.hidden = true;
  root.append(input, list);

  let matches: AcItem[] = [];
  let active = -1;

  const close = () => {
    list.hidden = true;
    active = -1;
  };

  const render = () => {
    list.innerHTML = "";
    matches.slice(0, 8).forEach((m, i) => {
      const row = document.createElement("div");
      row.className = "ac-row" + (i === active ? " active" : "");
      row.innerHTML = `<span class="ac-label">${m.label}</span>`;
      const meta = document.createElement("span");
      meta.className = "ac-meta";
      if (m.hint) meta.innerHTML += `<span class="ac-hint">${m.hint}</span>`;
      if (m.url) {
        const link = document.createElement("a");
        link.className = "ac-link";
        link.href = m.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.title = `Source for ${m.label} on Memory Alpha`;
        link.textContent = "↗";
        // Don't let the link's mousedown select the row as a guess.
        link.addEventListener("mousedown", (ev) => ev.stopPropagation());
        meta.appendChild(link);
      }
      if (meta.childNodes.length) row.appendChild(meta);
      row.addEventListener("mousedown", (ev) => {
        ev.preventDefault(); // keep input focus
        pick(m.value);
      });
      list.appendChild(row);
    });
    list.hidden = matches.length === 0;
  };

  const pick = (value: string) => {
    close();
    input.value = "";
    onPick(value);
  };

  const update = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      close();
      return;
    }
    matches = items.filter((m) => m.label.toLowerCase().includes(q));
    active = -1;
    render();
  };

  input.addEventListener("input", update);
  input.addEventListener("focus", update);
  input.addEventListener("blur", () => setTimeout(close, 150));
  input.addEventListener("keydown", (ev) => {
    if (list.hidden) return;
    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      active = Math.min(active + 1, Math.min(matches.length, 8) - 1);
      render();
    } else if (ev.key === "ArrowUp") {
      ev.preventDefault();
      active = Math.max(active - 1, 0);
      render();
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      // Enter takes the highlighted row; otherwise an exact label match, or —
      // when the query narrows to a single suggestion — that suggestion, so
      // typing a name and hitting Enter just works.
      const value =
        active >= 0
          ? matches[active].value
          : exactMatch() ?? (matches.length === 1 ? matches[0].value : undefined);
      if (value) pick(value);
    } else if (ev.key === "Escape") {
      close();
    }
  });

  const exactMatch = (): string | undefined => {
    const q = input.value.trim().toLowerCase();
    return matches.find((m) => m.label.toLowerCase() === q)?.value;
  };

  /** Swap the item pool (e.g. when a practice round picks a new puzzle). */
  const setItems = (next: AcItem[]) => {
    items = next;
  };

  return { input, root, setItems };
}
