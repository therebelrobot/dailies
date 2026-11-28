/**
 * Lightweight autocomplete input with keyboard navigation.
 * Items: { value: string (canonical name), label: string (display), hint?: string }
 */
export interface AcItem {
  value: string;
  label: string;
  hint?: string;
}

export function createAutocomplete(
  items: AcItem[],
  onPick: (value: string) => void,
): { input: HTMLInputElement; root: HTMLElement } {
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
      row.innerHTML = `<span class="ac-label">${m.label}</span>` +
        (m.hint ? `<span class="ac-hint">${m.hint}</span>` : "");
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
      const value = active >= 0 ? matches[active].value : exactMatch();
      if (value) pick(value);
    } else if (ev.key === "Escape") {
      close();
    }
  });

  const exactMatch = (): string | undefined => {
    const q = input.value.trim().toLowerCase();
    return matches.find((m) => m.label.toLowerCase() === q)?.value;
  };

  return { input, root };
}
