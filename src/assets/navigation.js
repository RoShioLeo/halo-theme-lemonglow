import { setupMenuIcons } from './menu-icons.js';

/** Native link navigation with independent, recursive disclosure controls. */
export function setupNavigation(header) {
  setupMenuIcons(header);
  const navigation = header.querySelector(".ls-nav");
  const menuToggle = header.querySelector("[data-menu-toggle]");
  if (!navigation) return;
  const desktop = window.matchMedia("(min-width: 761px)");
  const items = [...navigation.querySelectorAll("[data-nav-item]")];
  const links = [...navigation.querySelectorAll(".ls-nav-link, a[href]")];
  const timers = new Map();
  const hoverOpened = new Set();
  const row = (item) => [...item.children].find((child) => child.classList.contains("ls-nav-row"));
  const panel = (item) => [...item.children].find((child) => child.hasAttribute("data-submenu"));
  const toggle = (item) => row(item)?.querySelector("[data-submenu-toggle]");
  const link = (item) => row(item)?.querySelector(".ls-nav-link, a[href]");
  const parentItem = (item) => item.parentElement?.closest("[data-nav-item]");
  const firstLink = () => navigation.querySelector(".ls-nav-link, a[href]");
  const groupOnly = (entry) => {
    const item = entry.closest("[data-nav-item]");
    const href = entry.getAttribute("href")?.trim();
    return !!(item && panel(item) && (!href || href === "#"));
  };
  const rootItems = items.filter((item) => !parentItem(item));
  const expanded = (item) => toggle(item)?.getAttribute("aria-expanded") === "true";
  const focus = (element) => element?.focus({ preventScroll: true });
  let restoringFocus = false;
  const restoreFocus = (element) => {
    const previous = restoringFocus;
    restoringFocus = true;
    try { focus(element); } finally { restoringFocus = previous; }
  };
  const branchControl = (item) => desktop.matches ? (link(item) || toggle(item)) : (toggle(item) || link(item));
  const cancelTimer = (item) => { if (timers.has(item)) window.clearTimeout(timers.get(item)); timers.delete(item); };
  const closeAfterFocusExit = (container, event, close) => {
    if (!desktop.matches || container.contains(event.relatedTarget)) return;
    // A focusout microtask can run while activeElement is temporarily body.
    // Wait for the focus transfer to finish before hiding a potential click target.
    window.setTimeout(() => {
      if (desktop.matches && !container.contains(document.activeElement)) close();
    }, 0);
  };
  const fitSubmenu = (item) => {
    const submenu = panel(item);
    if (!submenu) return;
    submenu.style.removeProperty("--ls-submenu-offset");
    if (!desktop.matches || parentItem(item) || submenu.hidden) return;
    const bounds = submenu.getBoundingClientRect();
    if (!bounds.width) return;
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const offset = Math.max(16 - bounds.left, Math.min(0, viewportWidth - 16 - bounds.right));
    submenu.style.setProperty("--ls-submenu-offset", `${offset}px`);
  };
  const setState = (item, open) => {
    const button = toggle(item), submenu = panel(item);
    if (!button || !submenu) return;
    cancelTimer(item);
    if (!open) hoverOpened.delete(item);
    item.classList.toggle("is-submenu-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", `${open ? "收起" : "展开"}${button.dataset.navLabel || ""}的子菜单`);
    const group = link(item);
    group?.setAttribute("aria-expanded", String(open));
    submenu.hidden = !open;
    if (open) fitSubmenu(item);
    else submenu.style.removeProperty("--ls-submenu-offset");
  };
  const closeState = (item) => {
    [...(panel(item)?.children || [])].filter((child) => child.hasAttribute("data-nav-item")).forEach(closeState);
    setState(item, false);
  };
  const closeBranch = (item, returnFocus = false) => {
    const hadHiddenFocus = panel(item)?.contains(document.activeElement);
    closeState(item);
    if (returnFocus || hadHiddenFocus) restoreFocus(branchControl(item));
  };
  const closeSubmenus = (shouldRestoreFocus = true) => {
    const owner = rootItems.find((item) => panel(item)?.contains(document.activeElement));
    rootItems.forEach(closeState);
    if (shouldRestoreFocus && owner) restoreFocus(branchControl(owner));
  };
  const openBranch = (item, fromHover = false) => {
    if (!panel(item)) return;
    [...item.parentElement.children].filter((sibling) => sibling !== item && sibling.hasAttribute("data-nav-item")).forEach((sibling) => closeBranch(sibling));
    setState(item, true);
    if (fromHover) hoverOpened.add(item);
    else hoverOpened.delete(item);
  };
  const closeMenu = (returnFocus = false) => {
    const active = document.activeElement;
    const navigationHadFocus = navigation.contains(active);
    closeSubmenus(false);
    header.classList.remove("is-menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "展开导航");
    if (desktop.matches) {
      if (active === menuToggle) restoreFocus(firstLink());
      else if (navigationHadFocus && active?.closest("[data-submenu]")) {
        const owner = rootItems.find((item) => item.contains(active));
        restoreFocus(branchControl(owner));
      }
    } else if (returnFocus || navigationHadFocus) focus(menuToggle);
  };
  const markCurrent = () => {
    items.forEach((item) => item.classList.remove("is-current-ancestor"));
    links.forEach((entry) => entry.removeAttribute("aria-current"));
    const locationUrl = new URL(window.location.href);
    const candidates = links.flatMap((entry) => {
      if (groupOnly(entry) || !entry.hasAttribute("href")) return [];
      const url = new URL(entry.href, locationUrl);
      if (url.origin !== locationUrl.origin || url.pathname !== locationUrl.pathname) return [];
      if ((url.search && url.search !== locationUrl.search) || (url.hash && url.hash !== locationUrl.hash)) return [];
      let depth = 0;
      for (let item = entry.closest("[data-nav-item]"); item; item = parentItem(item)) depth++;
      return [{ entry, score: depth * 10 + (url.search ? 1 : 0) + (url.hash ? 2 : 0) }];
    });
    candidates.sort((a, b) => b.score - a.score);
    let current = candidates[0]?.entry;
    const exact = !!current;
    if (!current && header.dataset.navSection) {
      current = links.find((entry) => {
        if (groupOnly(entry) || !entry.hasAttribute("href")) return false;
        const url = new URL(entry.href, locationUrl);
        return url.origin === locationUrl.origin && url.pathname === header.dataset.navSection;
      });
    }
    if (!current) return;
    current.setAttribute("aria-current", exact ? "page" : "location");
    let item = current.closest("[data-nav-item]");
    if (!exact && item) item.classList.add("is-current-ancestor");
    for (item = item && parentItem(item); item; item = parentItem(item)) {
      item.classList.add("is-current-ancestor");
      link(item)?.setAttribute("aria-current", "location");
    }
  };
  items.forEach((item) => {
    if (!panel(item)) return;
    const group = link(item);
    group?.setAttribute("aria-controls", panel(item).id);
    group?.setAttribute("aria-expanded", "false");
    if (group && groupOnly(group)) {
      group.classList.add("ls-nav-group");
      group.setAttribute("data-nav-group", "");
      group.setAttribute("role", "button");
      group.setAttribute("tabindex", "0");
      group.setAttribute("aria-controls", panel(item).id);
      group.setAttribute("aria-expanded", "false");
    }
    toggle(item)?.addEventListener("click", () => {
      if (expanded(item) && !hoverOpened.has(item)) closeBranch(item);
      else openBranch(item);
    });
    item.addEventListener("pointerenter", (event) => {
      if (!desktop.matches || event.pointerType === "touch") return;
      for (let ancestor = item; ancestor; ancestor = parentItem(ancestor)) cancelTimer(ancestor);
      if (!expanded(item)) openBranch(item, true);
    });
    item.addEventListener("pointerleave", (event) => {
      if (!desktop.matches || event.pointerType === "touch") return;
      cancelTimer(item);
      timers.set(item, window.setTimeout(() => {
        timers.delete(item);
        if (hoverOpened.has(item) && !item.contains(document.activeElement)) closeBranch(item);
      }, 180));
    });
    item.addEventListener("focusin", (event) => {
      for (let ancestor = item; ancestor; ancestor = parentItem(ancestor)) cancelTimer(ancestor);
      // Desktop disclosure buttons are hidden; the parent link is the visible
      // keyboard entry. Restoring focus after Escape must not reopen it.
      if (desktop.matches && event.target === group && !restoringFocus && !expanded(item)) openBranch(item);
    });
    item.addEventListener("focusout", (event) => {
      closeAfterFocusExit(item, event, () => closeBranch(item));
    });
  });
  menuToggle?.addEventListener("click", () => {
    if (desktop.matches || header.classList.contains("is-menu-open")) return closeMenu();
    header.classList.add("is-menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "收起导航");
    focus(firstLink());
  });
  links.forEach((entry) => entry.addEventListener("click", (event) => {
    if (groupOnly(entry)) {
      event.preventDefault();
      const item = entry.closest("[data-nav-item]");
      if (expanded(item) && !hoverOpened.has(item)) closeBranch(item);
      else openBranch(item);
    } else closeMenu();
  }));
  navigation.addEventListener("keydown", (event) => {
    if (event.defaultPrevented) return;
    const control = event.target?.closest?.(".ls-nav-link, [data-submenu-toggle]");
    const item = control?.closest("[data-nav-item]");
    if (!item) return;
    const submenu = panel(item);
    const list = item.parentElement;
    const siblings = [...list.children].filter((child) => child.hasAttribute("data-nav-item"));
    const position = siblings.indexOf(item);
    let handled = true;
    if (control.hasAttribute("data-nav-group") && ["Enter", " "].includes(event.key)) control.click();
    else if (event.key === "Escape") {
      if (expanded(item)) closeBranch(item, true);
      else {
        const owner = parentItem(item);
        if (owner && expanded(owner)) closeBranch(owner, true);
        else handled = false;
      }
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && submenu) {
      openBranch(item);
      const children = [...submenu.children].filter((child) => child.hasAttribute("data-nav-item"));
      focus(link(event.key === "ArrowUp" ? children.at(-1) : children[0]));
    } else if (event.key === "ArrowRight" && submenu) {
      openBranch(item); focus(submenu.querySelector(".ls-nav-link, a[href]"));
    } else if (event.key === "ArrowLeft" && parentItem(item)) closeBranch(parentItem(item), true);
    else if (event.key === "Home" || event.key === "End") focus(link(event.key === "Home" ? siblings[0] : siblings.at(-1)));
    else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && (list.hasAttribute("data-submenu") || !desktop.matches)) {
      focus(link(siblings[(position + (event.key === "ArrowDown" ? 1 : siblings.length - 1)) % siblings.length]));
    } else if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && desktop.matches && !list.hasAttribute("data-submenu")) {
      focus(link(siblings[(position + (event.key === "ArrowRight" ? 1 : siblings.length - 1)) % siblings.length]));
    } else handled = false;
    if (handled) event.preventDefault();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (items.some(expanded)) { event.preventDefault(); closeSubmenus(); }
    else if (header.classList.contains("is-menu-open")) { event.preventDefault(); closeMenu(true); }
  });
  document.addEventListener("click", (event) => {
    if (header.contains(event.target)) return;
    if (!desktop.matches && header.classList.contains("is-menu-open")) closeMenu();
    else closeSubmenus();
  });
  navigation.addEventListener("focusout", (event) => {
    closeAfterFocusExit(navigation, event, () => closeSubmenus(false));
  });
  desktop.addEventListener("change", () => closeMenu());
  window.addEventListener("resize", () => rootItems.filter(expanded).forEach(fitSubmenu));
  window.addEventListener("hashchange", markCurrent);
  window.addEventListener("popstate", () => { closeMenu(); markCurrent(); });
  header.querySelector("[data-site-search]")?.addEventListener("click", () => { closeMenu(); window.SearchWidget?.open(); });
  markCurrent();
}
