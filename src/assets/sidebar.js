/** A quiet reading guide built from the rendered Markdown, with native anchors. */
const sidebar = document.querySelector(".ls-sidebar");
const toc = sidebar?.querySelector("[data-article-toc]");
const article = document.querySelector("#post-content");

const footerSlot = sidebar?.querySelector("[data-sidebar-footer]");
const siteFooter = document.querySelector("[data-site-footer]");
if (footerSlot && siteFooter) {
  // Move one existing node, retaining a single Halo footer injection. On phones
  // the sidebar is hidden, so restore the footer to its original document flow.
  const footerPosition = document.createComment("Mobile site footer position");
  siteFooter.before(footerPosition);
  const footerDesktop = matchMedia("(min-width: 761px)");
  const syncFooterPosition = () => {
    if (footerDesktop.matches) footerSlot.append(siteFooter);
    else footerPosition.after(siteFooter);
  };
  footerDesktop.addEventListener("change", syncFooterPosition);
  syncFooterPosition();
}

sidebar?.querySelectorAll("[data-sidebar-explore] a").forEach((link) => {
  if (new URL(link.href, location.href).pathname === location.pathname) {
    link.setAttribute("aria-current", "page");
  }
});

if (toc && article) {
  const headings = [...article.querySelectorAll("h2, h3")].filter((heading) => heading.textContent.trim());
  if (headings.length >= 2) {
    const list = toc.querySelector("[data-toc-list]");
    const usedIds = new Set([...document.querySelectorAll("[id]")].map((node) => node.id));
    const baseLevel = Math.min(...headings.map((heading) => Number(heading.tagName.slice(1))));
    const links = new Map();

    headings.forEach((heading, index) => {
      // Keep published Markdown anchors. Repair only missing or duplicate IDs,
      // checking the whole document so navigation never targets another element.
      if (!heading.id || document.getElementById(heading.id) !== heading) {
        const baseId = `ls-section-${index + 1}`;
        let id = baseId;
        let suffix = 2;
        while (usedIds.has(id)) id = `${baseId}-${suffix++}`;
        heading.id = id;
        usedIds.add(id);
      }
      if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
      const item = document.createElement("li");
      if (Number(heading.tagName.slice(1)) > baseLevel) item.className = "is-nested";
      const link = document.createElement("a");
      link.href = `#${encodeURIComponent(heading.id)}`;
      link.textContent = heading.textContent.trim().replace(/\s+/g, " ");
      item.append(link);
      list.append(item);
      links.set(heading, link);
    });

    toc.hidden = false;
    sidebar.querySelector("[data-sidebar-explore]").hidden = true;
    document.documentElement.classList.add("has-article-toc");

    const desktop = matchMedia("(min-width: 761px)");
    const header = document.querySelector("[data-site-header]");
    let activeLink;
    let framePending = false;
    const updateCurrentHeading = () => {
      framePending = false;
      if (!desktop.matches) return;
      const offset = (header?.getBoundingClientRect().bottom ?? 0) + 16 + 1;
      let current = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > offset) break;
        current = heading;
      }
      if (scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight) {
        current = headings[headings.length - 1];
      }
      const link = links.get(current);
      if (link === activeLink) return;
      activeLink?.removeAttribute("aria-current");
      link.setAttribute("aria-current", "location");
      activeLink = link;

      // Scroll only the directory, without moving the article or the viewport.
      const linkRect = link.getBoundingClientRect();
      const listRect = list.getBoundingClientRect();
      if (linkRect.top < listRect.top) list.scrollTop += linkRect.top - listRect.top;
      else if (linkRect.bottom > listRect.bottom) list.scrollTop += linkRect.bottom - listRect.bottom;
    };
    const scheduleUpdate = () => {
      if (framePending || !desktop.matches) return;
      framePending = true;
      requestAnimationFrame(updateCurrentHeading);
    };
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("hashchange", scheduleUpdate);
    desktop.addEventListener("change", scheduleUpdate);
    article.addEventListener("load", scheduleUpdate, true);
    new ResizeObserver(scheduleUpdate).observe(article);
    document.fonts.ready.then(scheduleUpdate);
    scheduleUpdate();
  }
}
