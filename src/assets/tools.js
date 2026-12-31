import "../css/tools.css";
import { setupMenuIcons } from "./menu-icons.js";

const grid = document.querySelector(".ls-tool-grid");
if (grid) {
  setupMenuIcons(grid);
  for (const logo of grid.querySelectorAll(".ls-tool-art img")) {
    logo.addEventListener("error", () => logo.remove(), { once: true });
    if (logo.complete && !logo.naturalWidth) logo.remove();
  }
}
