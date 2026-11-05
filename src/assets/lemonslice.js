/** Shared by the Halo theme and its local visual preview. */
import "./hero-typewriter.js";
import "./color-scheme.js";

const header = document.querySelector("[data-site-header]");
const hero = document.querySelector(".ls-hero");
document.body.classList.add(hero ? "has-hero" : "has-no-hero");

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
  const toggle = header.querySelector("[data-menu-toggle]");
  const closeMenu = () => {
    header.classList.remove("is-menu-open");
    toggle?.setAttribute("aria-expanded", "false");
    toggle?.setAttribute("aria-label", "展开导航");
  };
  toggle?.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") !== "true";
    header.classList.toggle("is-menu-open", expanded);
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.setAttribute("aria-label", expanded ? "收起导航" : "展开导航");
  });
  header.querySelectorAll(".ls-nav a").forEach((link) => {
    const url = new URL(link.href, window.location.href);
    if (url.origin === window.location.origin) {
      if (url.pathname === window.location.pathname) link.setAttribute("aria-current", "page");
      else if (url.pathname === header.dataset.navSection) link.setAttribute("aria-current", "location");
    }
    link.addEventListener("click", closeMenu);
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
  window.matchMedia("(min-width: 761px)").addEventListener("change", (event) => { if (event.matches) closeMenu(); });
  header.querySelector("[data-site-search]")?.addEventListener("click", () => { window.SearchWidget?.open(); });
}

document.querySelectorAll(".ls-post-cover img").forEach((image) => {
  const removeCover = () => {
    image.closest(".ls-post")?.classList.remove("has-cover");
    image.closest(".ls-post-cover")?.remove();
  };
  image.addEventListener("error", removeCover, { once: true });
  if (image.complete && image.naturalWidth === 0) removeCover();
});
