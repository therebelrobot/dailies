import { renderLanding } from "./landing";
import { renderExobiology } from "./games/exobiology";
import { renderGenreScan } from "./games/genrescan";
import "./style.css";

const root = document.getElementById("app")!;
const path = location.pathname.replace(/\/+$/, "") || "/";

if (path === "/exobiology") {
  renderExobiology(root);
} else if (path === "/genrescan") {
  renderGenreScan(root);
} else {
  renderLanding(root);
}
