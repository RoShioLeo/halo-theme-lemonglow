import { stores } from "@halo-dev/ui-shared";
import { watch } from "vue";
import { markDragHandles } from "./drag-handles.js";

// Theme UI extension: replace only the core Halo brand surfaces we recognize.
// The native PNG is embedded for exact matching, never used as our own image.
const nativeHaloLogo = "__NATIVE_HALO_LOGO_URI__";
const lemonLogo = "/themes/theme-anatole-lemonslice/assets/images/lemon.svg?v=6";
const observerKey = Symbol.for("lemonslice.branding-observer");
const titleWatchKey = Symbol.for("lemonslice.branding-title-watch");
const logoSourceKey = Symbol.for("lemonslice.branding-logo-source");
const editorLogoAttribute = "data-lemonslice-editor-logo";
globalThis[observerKey]?.disconnect();
globalThis[titleWatchKey]?.();

const globalInfoStore = stores.globalInfo();
let siteTitle = globalInfoStore.globalInfo?.siteTitle?.trim() || "LemonSlice Cloud";
let siteLogo = lemonLogo;
document.documentElement.classList.toggle("ls-app-typography", /^\/(?:console|uc)(?:\/|$)/.test(globalThis.location?.pathname || ""));

function loadSiteLogo() {
  if (globalThis[logoSourceKey]) return globalThis[logoSourceKey];
  // Halo's public global-info endpoint has no site logo. Read only the explicit
  // theme-owned meta from the public homepage, never a restricted settings API.
  if (typeof fetch !== "function" || typeof DOMParser !== "function") return Promise.resolve(lemonLogo);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  const source = fetch("/", {
    credentials: "omit",
    mode: "same-origin",
    redirect: "error",
    cache: "no-cache",
    signal: controller.signal,
  })
    .then((response) => {
      if (!response.ok) throw new Error("The public branding document is unavailable");
      return response.text();
    })
    .then((html) => {
      const headEnd = html.search(/<\/head\s*>/i);
      if (headEnd < 0) return lemonLogo;
      // The head is enough; article bodies and their media are never parsed.
      const page = new DOMParser().parseFromString(html.slice(0, headEnd), "text/html");
      const configured = page.head.querySelector('meta[name="lemonglow-site-logo"]')?.getAttribute("content")?.trim();
      if (!configured) return lemonLogo;
      const url = new URL(configured, globalThis.location.origin);
      if (!["https:", "http:"].includes(url.protocol) && !configured.startsWith("data:image/")) return lemonLogo;
      return url.href;
    })
    .catch(() => lemonLogo)
    .finally(() => clearTimeout(timeout));
  globalThis[logoSourceKey] = source;
  return source;
}

function updateSiteBrand(logo) {
  const link = logo.closest(".sidebar__logo-container a");
  if (!link) return;

  link.classList.add("ls-site-brand");
  link.setAttribute("aria-label", siteTitle);
  logo.classList.add("ls-site-brand-logo");
  logo.setAttribute("aria-hidden", "true");
  logo.removeAttribute("aria-label");
  logo.removeAttribute("role");

  let copy = link.querySelector(".ls-site-brand-copy");
  if (!copy) {
    copy = document.createElement("span");
    copy.className = "ls-site-brand-copy";
    const eyebrow = document.createElement("span");
    eyebrow.className = "ls-site-brand-eyebrow";
    eyebrow.textContent = "LEMONSLICE CLOUD";
    const name = document.createElement("span");
    name.className = "ls-site-brand-name";
    copy.append(eyebrow, name);
    link.append(copy);
  }
  const name = copy.querySelector(".ls-site-brand-name");
  if (name.textContent !== siteTitle) name.textContent = siteTitle;
  name.title = siteTitle;
}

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
    element.style.backgroundImage = `url(${JSON.stringify(siteLogo)})`;
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", "LemonSlice.Cloud");
    element.removeAttribute("aria-hidden");
    if (sidebar?.classList.contains("ls-app-sidebar")) updateSiteBrand(element);
  }
  if (element.matches("img") && element.parentElement?.matches(".avatar-wrapper.avatar-xs")) {
    const currentSource = element.getAttribute("src");
    const patchedSource = element.getAttribute(editorLogoAttribute);
    if (currentSource === nativeHaloLogo || (patchedSource !== null && currentSource === patchedSource)) {
      element.setAttribute(editorLogoAttribute, siteLogo);
      if (currentSource !== siteLogo) element.setAttribute("src", siteLogo);
      element.setAttribute("alt", "LemonSlice");
    } else if (patchedSource !== null) {
      // A Vue component may reuse its image node for a different provider.
      element.removeAttribute(editorLogoAttribute);
    }
  }
}

function updateSubtree(node) {
  if (!(node instanceof Element)) return;
  markDragHandles(node);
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
globalThis[titleWatchKey] = watch(
  () => globalInfoStore.globalInfo?.siteTitle,
  (title) => {
    siteTitle = title?.trim() || "LemonSlice Cloud";
    document.querySelectorAll(".sidebar.ls-app-sidebar svg.sidebar__logo").forEach(updateSiteBrand);
  },
  { immediate: true },
);

void loadSiteLogo().then((logo) => {
  siteLogo = logo;
  document.querySelectorAll(`svg.sidebar__logo, img[${editorLogoAttribute}]`).forEach(updateBrand);
});

export default {};
