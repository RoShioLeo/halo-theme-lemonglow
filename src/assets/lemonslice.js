/** Shared by the Halo theme and its local visual preview. */
import "./hero-typewriter.js";
import "./color-scheme.js";
import { setupNavigation } from "./navigation.js";

const header = document.querySelector("[data-site-header]");
const hero = document.querySelector(".ls-hero");
document.body.classList.add(hero ? "has-hero" : "has-no-hero");

const river = hero?.querySelector(".ls-hero-river");
if (river) {
  import("./river/hero.js")
    .then(({ mountRiver }) => mountRiver(river))
    .catch((error) => console.warn("江畔列车载入失败，保留静态头图。", error));
}

if (header) {
  const login = header.querySelector("[data-site-login]");
  if (login) {
    const syncLoginLink = () => {
      login.href = `/login?redirect_uri=${encodeURIComponent(location.pathname + location.search + location.hash)}`;
    };
    syncLoginLink();
    window.addEventListener("hashchange", syncLoginLink);
  }
  const syncHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 36);
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });
  setupNavigation(header);
}

document.querySelectorAll(".ls-post-cover img").forEach((image) => {
  const removeCover = () => {
    image.closest(".ls-post")?.classList.remove("has-cover");
    image.closest(".ls-post-cover")?.remove();
  };
  image.addEventListener("error", removeCover, { once: true });
  if (image.complete && image.naturalWidth === 0) removeCover();
});
