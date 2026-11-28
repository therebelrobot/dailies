import { GAMES } from "./engine/games";
import { el, renderHeader, startCountdown } from "./engine/shell";
import { loadStats } from "./engine/stats";
import { renderSubmissionModule } from "./submissions";

export function renderLanding(root: HTMLElement) {
  renderHeader({ parent: root, homeHref: "/", label: "Dailies", emoji: "🎲", theme: "neutral" });

  const wrap = el("div", "landing-wrap");

  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  wrap.appendChild(
    el("div", "masthead", `
      <div class="strap"><span>Two games · one page a day</span><span>${date}</span><span>Free · no account</span></div>
      <h1>the <em>dailies</em></h1>
      <div class="deck">A daily guessing gazette. One puzzle each, set at midnight UTC, the same for everyone.</div>
    `),
  );

  wrap.appendChild(
    el("p", "standfirst", "Pick your poison. Guess anything, and the page stamps how close you are across five traits. Converge before you run out of ink."),
  );

  const rack = el("div", "rack");
  for (const g of GAMES) {
    const s = loadStats(g.id);
    const streak = s.played
      ? `${s.streak > 0 ? "🔥 " : ""}${s.streak}-day streak`
      : "not played yet";
    const card = el<HTMLAnchorElement>("a", "poster", `
      <span class="stampmark">TODAY</span>
      <span class="kick">${g.kicker}</span>
      <h2>${g.title}</h2>
      <span class="d">${g.tagline}</span>
      <span class="meta">${g.count} · 6 attempts · ${streak}</span>
      <span class="cta">Read today's edition →</span>
    `);
    card.dataset.skin = g.skin;
    card.href = g.path;
    rack.appendChild(card);
  }
  wrap.appendChild(rack);

  wrap.appendChild(renderSubmissionModule());

  const howto = el("div", "howto");
  howto.appendChild(el("h3", "", "How a round reads"));
  howto.appendChild(
    el("div", "steps", `
      <div class="step"><div class="n">1</div><p><b>Guess anything.</b> Type any name from the world — the daily answer hides among hundreds.</p></div>
      <div class="step"><div class="n">2</div><p><b>Get stamped.</b> Each guess is judged on five traits: exact, close, or nothing.</p></div>
      <div class="step"><div class="n">3</div><p><b>Converge.</b> Narrow it down and name it in six attempts. The legend:</p></div>
    `),
  );
  howto.appendChild(
    el("div", "legend", `
      <span class="stampchip" data-s="hit"><span class="g">●</span> Exact</span>
      <span class="stampchip" data-s="partial"><span class="g">◐</span> Close</span>
      <span class="stampchip" data-s="miss"><span class="g">○</span> Nothing</span>
    `),
  );
  wrap.appendChild(howto);

  const colophon = el("p", "colophon", `Set at midnight UTC · resets in <b class="countdown"></b> · no tracking, no accounts`);
  wrap.appendChild(colophon);
  startCountdown(colophon.querySelector<HTMLElement>(".countdown")!);

  root.appendChild(wrap);
}
