const storageKey = "lemonslice-color-mode";
const root = document.documentElement;
const systemScheme = window.matchMedia("(prefers-color-scheme: dark)");
const validMode = (value) => ["system", "light", "dark"].includes(value) ? value : "system";
let mode = validMode(root.dataset.colorMode);
const labels = { system: "跟随系统", light: "浅色", dark: "深色" };
const modes = ["light", "dark", "system"];

function applyMode() {
  const scheme = mode === "system" ? (systemScheme.matches ? "dark" : "light") : mode;
  root.dataset.colorMode = mode;
  root.dataset.colorScheme = scheme;
  root.style.colorScheme = scheme;
  const meta = document.querySelector("[data-color-scheme-meta]");
  if (meta) meta.content = scheme === "dark" ? "#15171b" : "#ffffff";
  document.querySelectorAll("[data-color-mode-control]").forEach((control) => {
    const toggle = control.querySelector("[data-color-mode-toggle]");
    if (!toggle) return;
    toggle.title = `外观：${labels[mode]}${mode === "system" ? `（当前${labels[scheme]}）` : ""}`;
    const nextMode = modes[(modes.indexOf(mode) + 1) % modes.length];
    toggle.setAttribute("aria-label", `外观模式：${labels[mode]}，点击切换为${labels[nextMode]}`);
    control.hidden = false;
  });
}

document.querySelectorAll("[data-color-mode-control]").forEach((control) => {
  const toggle = control.querySelector("[data-color-mode-toggle]");
  toggle?.addEventListener("click", () => {
    mode = modes[(modes.indexOf(mode) + 1) % modes.length];
    try { window.localStorage.setItem(storageKey, mode); } catch (_) { /* Apply without persistence. */ }
    applyMode();
  });
});

systemScheme.addEventListener("change", () => {
  if (mode === "system") applyMode();
});

// Keep another open page in the same browser in sync with an explicit choice.
window.addEventListener("storage", (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  mode = validMode(event.newValue);
  applyMode();
});

applyMode();
