// FlipCalendar's original bridge decorations and silent two-shell bursts.
import { skyline } from "./city.js";
import { dot, rect, path, randomStream } from "./paint.js";
const star = new Path2D("M0 -6L1.6 -2 5.8 -1.8 2.55 1 3.6 5 -0 2.75 -3.6 5 -2.55 1 -5.8 -1.8 -1.6 -2Z");
function haloAtOrigin(c, hue, glow) {
  if (glow <= 0) return;
  const halo = c.createRadialGradient(0, 0, 1, 0, 0, 11);
  halo.addColorStop(0, hue + "ac");
  halo.addColorStop(1, hue + "00");
  c.globalAlpha = glow;
  rect(c, -11, -11, 22, 22, halo);
  c.globalAlpha = 1;
}
function starLight(c, glow) {
  haloAtOrigin(c, "#ffb84c", glow);
  c.fillStyle = "#ee9937";
  c.fill(star);
  c.save();
  c.scale(0.77, 0.77);
  c.fillStyle = "#ffda76";
  c.fill(star);
  c.globalAlpha = glow;
  c.fillStyle = "#fff6c9";
  c.fill(star);
  c.restore();
}
export function trimPine(c, tree, partyLight) {
  c.save();
  c.translate(tree.x, tree.y - tree.h);
  for (let i = 0; i < 4; i++) {
    const y = tree.h * (0.25 + 0.16 * i);
    const span = tree.r * (0.24 + 0.11 * i);
    for (let j = 0; j <= i + 3; j++) {
      const u = (2 * j) / (i + 3) - 1;
      const v = y + 2.6 * (1 - u * u) + u * (i % 2 ? 1 : -1);
      const hue = ["#ffe5a2", "#ff7762", "#8ad6da", "#ffcf63"][(i + j) % 4];
      c.globalAlpha = partyLight * 0.23;
      dot(c, u * span, v, 3.1, hue);
      c.globalAlpha = 0.74 + 0.26 * partyLight;
      dot(c, u * span, v, 1.05, hue);
    }
  }
  c.globalAlpha = 1;
  c.translate(tree.lean, 1);
  c.scale(0.84, 0.84);
  starLight(c, partyLight);
  c.restore();
}
export function illuminateBridge(bg, W, partyLight, lights) {
  bg.save();
  const wash = bg.createLinearGradient(0, 86, 0, 94);
  wash.addColorStop(0, "#ffaf4800");
  wash.addColorStop(0.74, "#ffb35180");
  wash.addColorStop(1, "#ffb35100");
  bg.globalAlpha = partyLight;
  rect(bg, 0, 86, W, 8, wash);
  bg.globalAlpha = 0.32 * (1 - lights) + partyLight;
  rect(bg, 0, 91.5, W, 0.85, "#ffcf76");
  for (let x = 110; x < W; x += 110) {
    rect(bg, x - 10, 93, 20, 0.85, "#ffda92");
    path(bg, "M" + (x - 10) + " 94v1l6 3v5m14-9v1l-6 3v5", null, "#ffb960", 0.8);
  }
  bg.restore();
}
// Anchor the hoist at the lamp post. The fly moves more than the canton.
const flagStars = new Path2D();
for (const [x, y, r] of [
  [3, 3, 1.8],
  [6, 1.2, 0.6],
  [7.2, 2.4, 0.6],
  [7.2, 4.2, 0.6],
  [6, 5.4, 0.6],
]) {
  const a = r > 1 ? -Math.PI / 2 : Math.atan2(3 - y, 3 - x);
  for (let j = 0; j < 10; j++) {
    const angle = a + (j * Math.PI) / 5,
      size = j % 2 ? r * 0.382 : r;
    const u = x + Math.cos(angle) * size,
      v = y + Math.sin(angle) * size;
    if (j === 0) flagStars.moveTo(u, v);
    else flagStars.lineTo(u, v);
  }
  flagStars.closePath();
}
// Preserve the original mounting points at 880 units. In narrower
// views only attach decorations to existing lamp posts inside the banks.
function posts(W) {
  const xs = [];
  for (let x = 165; x < W - 110; x += 110) if (Math.abs(x - W / 2) > W * 0.11) xs.push(x);
  if (!xs.length && W >= 400) return [165, 275];
  return xs;
}
function flags(ctx, W, t) {
  for (const x of posts(W)) {
    const phase = t * 2.3 + x * 0.028;
    const fold = 0.78 * Math.sin(phase),
      fly = 1.21 * Math.sin(phase - 1.9);
    ctx.save();
    ctx.translate(x + 0.55, 80);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(7, 0, 12, fold * 2, 18, fly);
    ctx.lineTo(18, 12 + fly);
    ctx.bezierCurveTo(12, 12 + fold * 2, 7, 12, 0, 12);
    ctx.closePath();
    const silk = ctx.createLinearGradient(0, 0, 18, 0);
    silk.addColorStop(0, "#da251d");
    silk.addColorStop(0.36, "#f43729");
    silk.addColorStop(0.66 + fold * 0.11, "#ba171b");
    silk.addColorStop(1, "#f63725");
    ctx.fillStyle = silk;
    ctx.fill();
    ctx.fillStyle = "#ffde00";
    ctx.fill(flagStars);
    ctx.restore();
  }
}
export function bridgeOrnaments(ctx, W, t, theme, partyLight, reduced) {
  if (theme?.ornament === "flag") return flags(ctx, W, reduced ? 0 : t);
  if (theme?.ornament !== "red" && theme?.ornament !== "amber") return;
  const amber = theme.ornament === "amber";
  // The brackets are attached to the four outer lamp posts. Keep the
  // tassels above the tallest road vehicles and below the train windows.
  for (const x of posts(W)) {
    const dir = x < W / 2 ? 1 : -1;
    ctx.save();
    ctx.translate(x, 79.5);
    ctx.scale(dir, 1);
    path(ctx, "M0 4L6 0H10M0 0H6", null, "#82603f", 1);
    ctx.translate(8, 0);
    if (!reduced) ctx.rotate(0.065 * Math.sin(t * 1.36 + x) + 0.03 * Math.sin(t * 2.5 + x * 0.3));
    rect(ctx, -0.45, 0, 0.9, 4, "#ecc387");
    ctx.translate(0, 8);
    const shade = amber ? "#c46b19" : "#a61922";
    const paper = amber ? "#ffbf48" : "#fa4a32";
    haloAtOrigin(ctx, paper, partyLight);
    for (const [radius, hue] of [
      [5.8, shade],
      [4.9, paper],
      [3.4, shade],
      [2.9, paper],
      [1.35, amber ? "#ffe795" : "#ff9453"],
    ]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, 4, 0, 0, 2 * Math.PI);
      ctx.fillStyle = hue;
      ctx.fill();
    }
    rect(ctx, -2, -4.8, 4, 1.15, "#ffd485");
    rect(ctx, -2, 3.6, 4, 1, "#ffbc52");
    rect(ctx, -0.8, 4.6, 1.6, 2.8, paper);
    ctx.restore();
  }
}

// One short, silent display at a time. Use scene time so fast-forwarding
// the clock never produces rapid flashes or a backlog of effects.
const fireRandom = randomStream(52237);
const sparks = Array.from({ length: 56 }, (_, i) => {
  const angle = i * 2.39996,
    speed = 0.26 + 0.8 * Math.sqrt(fireRandom());
  return {
    dx: Math.cos(angle) * speed,
    dy: Math.sin(angle) * speed,
    trail: 0.26 + fireRandom() * 0.48,
    life: 1.3 + fireRandom() * 1.06,
  };
});
function fireworks(ctx, t, light, W, height, interval, ornament, reflections) {
  const strength = light.dark;
  const n = Math.floor(t / interval),
    age = t % interval;
  if (age > 4.6) return;
  const x = W * [0.32, 0.66, 0.27, 0.72, 0.34, 0.64][n % 6];
  const site = light.lunar && light.visible > 0.05 && Math.abs(light.x * W - x) < 78 ? W - x : x;
  const hue = ornament === "gold" ? "#98d9ff" : "#ff8962";
  ctx.save();
  for (let j = 0; j < 2; j++) {
    const u = age - 0.74 * j;
    if (u < 0 || u > 3.4) continue;
    const cx = site + j * (site < W / 2 ? 1 : -1) * Math.min(47, W * 0.082);
    const cy = 84 - Math.min(93, Math.max(49, height * 0.131)) + 6 * j + ((n * 7) % 5);
    const size = (j ? 17 : 24) + (n % 4);
    if (u < 1) {
      const y = 81 - (81 - cy) * u * (1.6 - 0.6 * u);
      for (let k = 0; k < 6; k++) {
        ctx.globalAlpha = strength * (1 - k / 6) * 0.82;
        dot(ctx, cx + 3 * (1 - u), y + 1.65 * k, 0.95 - k * 0.1, "#ffe8a9");
      }
      continue;
    }
    const a = u - 1;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 1.5);
    glow.addColorStop(0, j ? "#ff955f" : "#ffca7e");
    glow.addColorStop(1, "#ffbe7000");
    ctx.globalAlpha = strength * 0.44 * Math.exp(-a * 1.6);
    rect(ctx, cx - 40, cy - 40, 80, 80, glow);
    const far = size * (1 - Math.exp(-2.05 * a));
    reflections.push({ x: cx, hue: j ? hue : "#ffd68a", alpha: strength * Math.max(0, 1 - a / 2) });
    ctx.lineCap = "round";
    for (const [i, s] of sparks.entries()) {
      if (a > s.life) continue;
      const color = (j ? i % 4 !== 0 : i % 4 === 0) ? hue : "#ffdc87";
      const tail = Math.max(0, a - s.trail);
      const near = size * (1 - Math.exp(-2.05 * tail));
      const x = cx + s.dx * far + 0.9 * a * a,
        y = cy + s.dy * far + 3.5 * a * a;
      const fade = strength * Math.min(1, (s.life - a) * 1.3);
      ctx.globalAlpha = 0.56 * fade;
      ctx.strokeStyle = color;
      ctx.lineWidth = i % 3 ? 0.76 : 1.13;
      ctx.beginPath();
      ctx.moveTo(cx + s.dx * near + 0.9 * tail * tail, cy + s.dy * near + 3.5 * tail * tail);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.globalAlpha = fade;
      dot(ctx, x, y, i % 3 ? 0.76 : 1.1, i % 4 === 1 ? "#fff5cf" : color);
    }
  }
  ctx.restore();
}

// Keep the burst above the mountain ridge but behind the buildings. Only
// allocate these two short canvas strips on nights with active fireworks.
export function createShow(c, width, height, line, sceneWidth, crop, light, theme) {
  const top = line - 144;
  const layer = document.createElement("canvas");
  layer.width = c.canvas.width;
  layer.height = Math.ceil((141 * c.canvas.height) / height);
  const cover = layer.cloneNode();
  const sky = layer.getContext("2d");
  const city = cover.getContext("2d");
  const sx = layer.width / width,
    sy = layer.height / 141;
  city.setTransform(sx, 0, 0, sy, -crop * sx, 60 * sy);
  skyline(city, sceneWidth, light);
  return (t) => {
    if (t % theme.interval > 4.6) return;
    const reflections = [];
    sky.setTransform(sx, 0, 0, sy, 0, 60 * sy);
    sky.clearRect(0, -60, width, 141);
    fireworks(sky, t, light, width, height, theme.interval, theme.ornament, reflections);
    sky.save();
    sky.resetTransform();
    sky.globalCompositeOperation = "destination-out";
    sky.drawImage(cover, 0, 0);
    sky.restore();
    c.drawImage(layer, 0, top, width, 141);
    c.save();
    for (const burst of reflections) {
      const rand = randomStream(519);
      for (let i = 0; i < 56; i++) {
        const spread = rand() + rand() - 1;
        c.globalAlpha = burst.alpha * (0.31 + 0.16 * Math.sin(t * 2 + i));
        rect(
          c,
          burst.x + 21 * spread + Math.sin(t * 2 + i) * 3,
          line + 51 + rand() * 28,
          3 + rand() * 5,
          0.82,
          burst.hue,
        );
      }
    }
    c.restore();
  };
}
