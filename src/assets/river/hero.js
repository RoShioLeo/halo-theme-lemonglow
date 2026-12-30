import { observeWeather, weatherLight, sceneryWeather, createPrecipitation } from "./weather.js";
import { celebrationAt, ribbonStrength } from "./calendar.js";
import { createShow, bridgeOrnaments, illuminateBridge } from "./celebration.js";
import { createBridge } from "./bridge.js";
import { lightAt } from "./light.js";
import { panorama, ripples } from "./landscape.js";
import { makeBanks } from "./shore.js";

export function mountRiver(canvas) {
  const hero = canvas.closest(".ls-hero");
  const c = canvas.getContext("2d", { alpha: false });
  if (!c) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const background = document.createElement("canvas");
  const bg = background.getContext("2d", { alpha: false });
  let width, sceneWidth, crop, height, line, bridge, banks, light, minute;
  let cssWidth, cssHeight, density;
  let theme,
    show,
    partyLight,
    firedAt = 0;
  let frame,
    timer,
    lastFrame,
    elapsed = 0;
  let inView = true;
  let condition = null,
    wx = sceneryWeather(0),
    precipitation;
  const credit = document.querySelector("[data-river-weather]");
  const checkWeather = observeWeather((code) => {
    if (credit) credit.hidden = code === null;
    if (code === condition) return;
    condition = code;
    wx = sceneryWeather(code ?? 0);
    minute = undefined;
    if (bridge && still.matches) resume();
  });

  // A 16:9 hero uses FlipCalendar’s native 880-unit view. Keep the
  // deck level and let the whole scene fit between the portrait edges.
  function resize() {
    const w = hero.clientWidth,
      h = hero.clientHeight;
    if (!w || !h || (cssWidth === w && cssHeight === h && density === window.devicePixelRatio)) return;
    cssWidth = w;
    cssHeight = h;
    density = window.devicePixelRatio;
    const scale = Math.min(Math.max(w / 880, Math.min(w / 390, h / 500)), h / 340);
    width = w / scale;
    height = h / scale;
    sceneWidth = Math.max(width, Math.min(880, width * 1.14));
    crop = (sceneWidth - width) / 2;
    line = 0.66 * height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3000000 / (w * h)));
    background.width = canvas.width = Math.round(w * ratio);
    background.height = canvas.height = Math.round(h * ratio);
    canvas.style.height = h + "px";
    for (const ctx of [c, bg]) ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    bridge = createBridge(c, sceneWidth);
    precipitation = createPrecipitation(c, width, height, line);
    minute = undefined;
  }

  function paint(now) {
    const clock = new Date();
    const current = Math.floor(clock.getTime() / 60000);
    const refresh = current !== minute;
    if (refresh) {
      const date = new Date(current * 60000);
      checkWeather();
      light = weatherLight(lightAt(date, width / height < 1 ? 390 : 880), wx);
      const next = celebrationAt(
        date,
        light.dark * Math.max(0, 1 - wx.fog - 1.5 * wx.rain - wx.snow - wx.thunder),
        still.matches,
      );
      if (next?.interval !== theme?.interval || next?.ornament !== theme?.ornament) firedAt = elapsed;
      theme = next;
      partyLight = light.lights * (theme?.ornament === "gold" ? ribbonStrength(date) : light.city.crown);
      panorama(bg, width, height, line, light, sceneWidth, crop);
      bg.save();
      bg.translate(-crop, line - 84);
      bridge.drawDeck(bg, light.tone, light.lights, wx);
      if (theme?.ornament === "gold") illuminateBridge(bg, sceneWidth, partyLight, light.lights);
      bg.restore();
      banks = makeBanks(sceneWidth, height, line, light, canvas.width / width, theme?.ornament === "pine", partyLight);
      show = theme?.interval ? createShow(c, width, height, line, sceneWidth, crop, light, theme) : null;
      minute = current;
    }
    if (lastFrame !== undefined) elapsed += Math.min(0.2, (now - lastFrame) / 1000);
    lastFrame = now;
    // Only repaint the lower part containing traffic and moving reflections.
    const cut =
      refresh || wx.rain || wx.snow || wx.fog ? 0 : Math.floor(((line - (show ? 145 : 50)) * canvas.height) / height);
    c.save();
    c.resetTransform();
    c.drawImage(background, 0, cut, canvas.width, canvas.height - cut, 0, cut, canvas.width, canvas.height - cut);
    c.restore();
    ripples(c, width, height, line, light, elapsed, crop);
    show?.(elapsed - firedAt);
    c.save();
    c.translate(-crop, line - 84);
    bridge.drawTraffic(clock, light, wx, elapsed);
    if (theme) bridgeOrnaments(c, sceneWidth, elapsed, theme, partyLight, still.matches);
    c.restore();
    // Do not accumulate antialiased tree edges in the untouched sky.
    c.save();
    c.beginPath();
    c.rect(0, (cut * height) / canvas.height, width, height);
    c.clip();
    c.translate(-crop, 0);
    banks(c);
    c.restore();
    if (wx.rain || wx.snow || wx.fog) precipitation(elapsed, wx, light);
    if (refresh) canvas.dataset.ready = "";

    if (still.matches) {
      timer = setTimeout(resume, 60000 - (Date.now() % 60000) + 50);
    } else {
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    if (now - lastFrame >= 1000 / 30 - 1) paint(now);
    else frame = requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    lastFrame = undefined;
    if (inView && !document.hidden) {
      resize();
      if (bridge) paint(performance.now());
    }
  }
  resume();
  new ResizeObserver(resume).observe(hero);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    resume();
  }).observe(hero);
  document.addEventListener("visibilitychange", resume);
  window.addEventListener("pageshow", resume);
  still.addEventListener("change", () => {
    minute = undefined;
    resume();
  });
}
