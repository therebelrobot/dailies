import { el } from "./engine/shell";

export type SubmissionKind = "movie" | "character" | "both";

interface SubmissionOption {
  kind: Exclude<SubmissionKind, "both">;
  label: string;
  description: string;
  cta: string;
  issueLabel: string;
  href: string;
}

const OPTIONS: Record<Exclude<SubmissionKind, "both">, SubmissionOption> = {
  movie: {
    kind: "movie",
    label: "Missing a movie?",
    description: "Suggest a horror film for Cinephobia. Include an IMDb link so the title can be checked.",
    cta: "Post a movie suggestion",
    issueLabel: "Movie issue",
    href: "https://github.com/therebelrobot/dailies/issues/1",
  },
  character: {
    kind: "character",
    label: "Missing a character?",
    description: "Suggest a Star Trek character for Exobiology. Include a Memory Alpha link so the details can be checked.",
    cta: "Post a character suggestion",
    issueLabel: "Character issue",
    href: "https://github.com/therebelrobot/dailies/issues/2",
  },
};

function renderOption(option: SubmissionOption): HTMLAnchorElement {
  const link = el<HTMLAnchorElement>("a", "submission-card");
  link.href = option.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.dataset.kind = option.kind;
  link.setAttribute("aria-label", `${option.label} ${option.cta}`);
  link.innerHTML = `
    <span class="submission-eyebrow">${option.issueLabel}</span>
    <strong>${option.label}</strong>
    <span class="submission-description">${option.description}</span>
    <span class="submission-cta">${option.cta} <span aria-hidden="true">↗</span></span>
  `;
  return link;
}

/**
 * Reusable submission desk. The linked GitHub issues are the source of truth;
 * this module only gives visitors an obvious route to the right one.
 */
export function renderSubmissionModule(kind: SubmissionKind = "both"): HTMLElement {
  const section = el("section", "submission-module");
  section.setAttribute("aria-labelledby", "submission-module-title");

  const intro = el("div", "submission-intro");
  const title = el("h3", "", "Missing something?");
  title.id = "submission-module-title";
  intro.appendChild(title);
  intro.appendChild(
    el(
      "p",
      "",
      kind === "both"
        ? "Spotted a title that belongs in the rotation? Send it to the right submission desk. Each night, the day's suggestions are collected into a digest on the same issue."
        : "Spotted a title that belongs in the rotation? Send it to the submission desk. Each night, the day's suggestions are collected into a digest on the same issue.",
    ),
  );
  section.appendChild(intro);

  const grid = el("div", "submission-grid");
  const selected = kind === "both" ? [OPTIONS.movie, OPTIONS.character] : [OPTIONS[kind]];
  grid.dataset.count = String(selected.length);
  for (const option of selected) grid.appendChild(renderOption(option));
  section.appendChild(grid);

  return section;
}
