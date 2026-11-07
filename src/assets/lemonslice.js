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
  const navigation = header.querySelector(".ls-nav");
  const desktopNavigation = window.matchMedia("(min-width: 761px)");
  const firstNavigationLink = () => navigation?.querySelector("a[href]");
  const closeMenu = (returnFocus = false) => {
    const activeElement = document.activeElement;
    const navigationHadFocus = navigation?.contains(activeElement);
    header.classList.remove("is-menu-open");
    toggle?.setAttribute("aria-expanded", "false");
    toggle?.setAttribute("aria-label", "展开导航");
    // Neither a newly hidden mobile menu nor the desktop-hidden toggle should
    // retain focus after closing or crossing the responsive breakpoint.
    if (desktopNavigation.matches) {
      if (returnFocus || activeElement === toggle) firstNavigationLink()?.focus({ preventScroll: true });
    } else if (returnFocus || navigationHadFocus) {
      toggle?.focus({ preventScroll: true });
    }
  };
  toggle?.addEventListener("click", () => {
    if (desktopNavigation.matches || header.classList.contains("is-menu-open")) {
      closeMenu();
      return;
    }
    header.classList.add("is-menu-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "收起导航");
    // The navigation precedes the action group in document order. Start here
    // so Tab visits its links instead of jumping straight into the article.
    firstNavigationLink()?.focus({ preventScroll: true });
  });
  header.querySelectorAll(".ls-nav a").forEach((link) => {
    const url = new URL(link.href, window.location.href);
    if (url.origin === window.location.origin) {
      if (url.pathname === window.location.pathname) link.setAttribute("aria-current", "page");
      else if (url.pathname === header.dataset.navSection) link.setAttribute("aria-current", "location");
    }
    link.addEventListener("click", () => closeMenu());
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented || !header.classList.contains("is-menu-open")) return;
    event.preventDefault();
    closeMenu(true);
  });
  desktopNavigation.addEventListener("change", () => closeMenu());
  header.querySelector("[data-site-search]")?.addEventListener("click", () => {
    closeMenu();
    window.SearchWidget?.open();
  });
}

document.querySelectorAll(".ls-post-cover img").forEach((image) => {
  const removeCover = () => {
    image.closest(".ls-post")?.classList.remove("has-cover");
    image.closest(".ls-post-cover")?.remove();
  };
  image.addEventListener("error", removeCover, { once: true });
  if (image.complete && image.naturalWidth === 0) removeCover();
});
