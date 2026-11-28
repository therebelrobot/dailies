import { renderLanding } from "./landing";
import { renderExobiology } from "./games/exobiology";
import { renderWhoDies } from "./games/whodies";
import "./style.css";

const root = document.getElementById("app")!;
const path = location.pathname.replace(/\/+$/, "") || "/";

if (path === "/exobiology") {
  renderExobiology(root);
} else if (path === "/whodies") {
  renderWhoDies(root);
} else {
  renderLanding(root);
}
