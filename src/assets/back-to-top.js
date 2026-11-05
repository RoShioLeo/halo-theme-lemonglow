const backToTopButtons = Array.from(document.querySelectorAll("[data-back-to-top]"));

if (backToTopButtons.length) {
  const scrollContainer = document.querySelector("[data-back-to-top-scroll]");
  const scrollTarget = scrollContainer || window;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scrollFrame = 0;

  const syncVisibility = () => {
    scrollFrame = 0;
    const hidden = (scrollContainer ? scrollContainer.scrollTop : window.scrollY) <= 64;
    backToTopButtons.forEach((button) => { button.hidden = hidden; });
  };

  const queueVisibility = () => {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(syncVisibility);
  };

  backToTopButtons.forEach((button) => {
    button.addEventListener("click", () => {
      scrollTarget.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
    });
  });

  scrollTarget.addEventListener("scroll", queueVisibility, { passive: true });
  window.addEventListener("pageshow", queueVisibility);
  syncVisibility();
}
