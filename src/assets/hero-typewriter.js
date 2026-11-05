/** Keep the visible text and terminal caret centered together while typing. */
const heading = document.querySelector(".ls-hero-title");
const pendingClass = "ls-typewriter-pending";

if (heading) {
  const title = heading.textContent.trim();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (title && !reducedMotion.matches) {
    const characters = typeof Intl.Segmenter === "function"
      ? Array.from(new Intl.Segmenter(document.documentElement.lang, { granularity: "grapheme" }).segment(title), (part) => part.segment)
      : Array.from(title);
    const visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");
    const prefix = document.createTextNode("");
    // Keep the last character with the caret when a long title wraps on mobile.
    const ending = document.createElement("span");
    ending.className = "ls-hero-type-ending";
    const lastCharacter = document.createElement("span");
    lastCharacter.className = "ls-hero-type-character";
    const caret = document.createElement("span");
    caret.className = "ls-hero-caret";
    ending.append(lastCharacter, caret);
    visual.append(prefix, ending);
    heading.setAttribute("aria-label", title);
    heading.replaceChildren(visual);
    heading.dataset.typingState = "waiting";

    let count = 0;
    let timer;
    const paint = () => {
      prefix.textContent = characters.slice(0, Math.max(0, count - 1)).join("");
      lastCharacter.textContent = characters[count - 1] || "";
    };
    const typeNext = () => {
      count += 1;
      paint();
      heading.dataset.typingState = count === characters.length ? "done" : "typing";
      if (count < characters.length) timer = window.setTimeout(typeNext, 140);
    };
    timer = window.setTimeout(typeNext, 1000);

    reducedMotion.addEventListener("change", (event) => {
      if (!event.matches) return;
      window.clearTimeout(timer);
      count = characters.length;
      paint();
      heading.dataset.typingState = "done";
    });
  }
}

document.documentElement.classList.remove(pendingClass);
