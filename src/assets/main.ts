import "../css/tailwind.css";
import "../css/style.scss";
import "../css/color-scheme.scss";
import "../css/lemonslice.css";
import "../css/social-icons.css";
import "../css/back-to-top.css";
import "../css/errors.css";
import "./lemonslice.js";
import "./comments.js";
import "./sidebar.js";
import "./search-style.js";
import "./back-to-top.js";

document.addEventListener("DOMContentLoaded", () => {
  const href = location.href; // http://localhost:8090/
  const pathname = location.pathname; // /
  const origin = location.origin; // http://localhost:8090
  const menuNodes = document.querySelectorAll(".nav .nav-item a");

  const menuNodesArray = Array.from(menuNodes);

  const homeMenu = menuNodesArray.find((node) => {
    return [href, pathname, origin].includes(node.getAttribute("href") || "");
  });

  if (homeMenu) {
    homeMenu.parentElement?.classList.add("current");
    return;
  }

  menuNodes.forEach((node) => {
    const currentHref = node.getAttribute("href");

    if (!currentHref) {
      return;
    }

    if ([href, pathname].includes(currentHref)) {
      node.parentElement?.classList.add("current");
      return;
    }
  });
});
