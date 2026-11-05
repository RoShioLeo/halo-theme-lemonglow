// Theme UI extension: replace only the core Halo brand surfaces we recognize.
// The native PNG is embedded for exact matching, never used as our own image.
const nativeHaloLogo = "__NATIVE_HALO_LOGO_URI__";
const lemonLogo = "/themes/theme-anatole-lemonslice/assets/images/lemon.svg?v=6";
const observerKey = Symbol.for("lemonslice.branding-observer");
globalThis[observerKey]?.disconnect();

function updateBrand(element) {
  // Console and UC share native components. Mark only their sidebars and page
  // header actions; Vue keeps ownership of menus, form controls and handlers.
  const managedRoute = /^\/(?:console|uc)(?:\/|$)/.test(globalThis.location?.pathname || "");
  const sidebar = element.matches("aside.sidebar") ? element : element.closest("aside.sidebar");
  if (sidebar?.querySelector("svg.sidebar__logo")) {
    sidebar.classList.remove("ls-console-sidebar");
    sidebar.classList.toggle("ls-app-sidebar", managedRoute);
  }
  if (element.matches(".page-header__actions") && element.closest(".page-header")) {
    element.classList.toggle("ls-app-header-actions", managedRoute);
  }
  if (element.matches("svg.sidebar__logo")) {
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", "LemonSlice.Cloud");
    element.removeAttribute("aria-hidden");
  }
  if (
    element.matches("img") &&
    element.parentElement?.matches(".avatar-wrapper.avatar-xs") &&
    element.getAttribute("src") === nativeHaloLogo
  ) {
    element.setAttribute("src", lemonLogo);
    element.setAttribute("alt", "LemonSlice");
  }
}

function updateSubtree(node) {
  if (!(node instanceof Element)) return;
  updateBrand(node);
  node.querySelectorAll("aside.sidebar, svg.sidebar__logo, .page-header__actions, .avatar-wrapper.avatar-xs > img").forEach(updateBrand);
}

// Keep Vue's SVG children intact. CSS supplies the replacement at first paint.
updateSubtree(document.documentElement);
const observer = new MutationObserver((records) => {
  for (const record of records) {
    if (record.type === "attributes") updateBrand(record.target);
    else record.addedNodes.forEach(updateSubtree);
  }
});
observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["src"],
});
globalThis[observerKey] = observer;

export default {};
