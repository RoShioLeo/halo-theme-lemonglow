import { cloudCover, atmosphere } from "./weather.js";
// Full-bleed version of FlipCalendar's Jiangpan train scene. The horizon
// and title are placed in viewport space; vehicles keep a uniform scale.
import { dot, rect, path, gradient, glow, randomStream } from "./paint.js";
import { skyline } from "./city.js";

function sky(c, w, h, line, light, rnd) {
  const { day, twilight, dark, tone, lunar, moon, visible } = light;
  const x = w * light.x,
    y = h * light.y;
  rect(
    c,
    0,
    0,
    w,
    line + 1,
    gradient(c, 0, line, [
      [0, tone(0x101113, 0x171929, 0x284e75)],
      [0.42, tone(0x171e33, 0x41405d, 0x58aee1)],
      [0.72, tone(0x30334c, 0xf9916c, 0xb1e1f6)],
      [0.92, tone(0x494257, 0xffd59b, 0xfff1cc)],
      [1, tone(0x494257, 0xffd59b, 0xfff1cc)],
    ]),
  );
  cloudCover(c, w, line, light);
  c.save();
  if (dark) {
    for (let i = 0; i < Math.floor((w * line) / 200); i++) {
      const u = rnd() * w,
        v = rnd() * line,
        sz = 0.2 + 0.98 * rnd() ** 5;
      c.globalAlpha = dark * (1 - light.weather.cloud) * (0.19 + rnd() * 0.81) * (1 - (v / line) * 0.91);
      dot(c, u, v, sz, "#fbf5e0");
      if (sz > 1.09) glow(c, u, v, 6, "#bfe4ff80");
    }
  }
  c.restore();
  const radius = Math.min(h * 0.043, w * 0.038);
  if (visible > 0) {
    c.save();
    c.globalAlpha = visible;
    glow(c, x, y, radius * 6, lunar ? "#b8d8ff56" : "#ffb361ad");
    glow(c, x, y, radius * 2.4, lunar ? "#def4ff48" : "#ffe7a4bc");
    if (lunar) {
      c.translate(x, y);
      c.rotate(moon.tilt);
      const k = 1 - 2 * moon.fraction;
      c.beginPath();
      c.arc(0, 0, radius, -Math.PI / 2, Math.PI / 2);
      c.ellipse(0, 0, Math.abs(k) * radius, radius, 0, Math.PI / 2, -Math.PI / 2, k > 0);
      c.closePath();
      c.fillStyle = "#fff6da";
      c.fill();
      c.clip();
      dot(c, -0.27 * radius, 0.32 * radius, 0.2 * radius, "#c3b29c40");
      dot(c, 0.12 * radius, -0.55 * radius, 0.11 * radius, "#d1c2b34d");
    } else dot(c, x, y, radius, tone(0xffb573, 0xffcb91, 0xfff9da));
    c.restore();
  }
  // Layer long wisps around the horizon, leaving open sky for the heading.
  const cloudRand = randomStream(6387);
  for (let i = 0; i < 33; i++) {
    const u = cloudRand() * 1.4 - 0.2,
      v = 0.12 + cloudRand() * 0.82;
    const len = (0.056 + cloudRand() ** 2 * 0.36) * w;
    const depth = (1.7 + cloudRand() * 7) * Math.min(1, h / 360) * (1 + light.weather.cloud * 2.5);
    c.save();
    c.translate(u * w, v * line);
    c.scale(len / 200, depth / 10);
    c.globalAlpha =
      (0.055 + 0.26 * cloudRand() + light.weather.cloud * 0.14) *
      (0.38 + day * 0.59 + twilight * 0.96) *
      (u > 0.15 && u < 0.85 && v < 0.77 ? 0.38 : 1);
    const g = gradient(c, -12, 2, [
      [0, tone(0x4c5585, 0x635486, 0xffffff)],
      [1, tone(0xfbb5bc, 0xffcf93, 0xfffbe7)],
    ]);
    path(c, "M0 1Q16 -2 33 -1Q60 -5 79 -4C95 -4 98 -10 119 -9Q131 -13 148 -6L181 -3L200 0L164 1Q68 3 0 1Z", g);
    rect(c, 43, 5, 119, 0.7, "#ffe1be");
    c.restore();
  }
}

// Original FlipCalendar profile, with both ridges behind the city.
// The deck stays at y=84, so only open sky and foreground water expand.
function ridges(c, w, tone, snow) {
  c.save();
  c.scale(w / 880, 1);
  const ridge = (profile, tint) => {
    const shape = new Path2D(profile + "V92H0Z");
    c.fillStyle = tint;
    c.fill(shape);
    if (!snow) return;
    c.save();
    c.clip(shape);
    c.globalAlpha = snow ** 0.82;
    path(c, profile, null, tone(0x92aacc, 0xe3d7e0, 0xf6fcff), 3 + snow * 14);
    c.restore();
  };
  ridge(
    "M0 81L72 45 105 62 132 52 178 67 207 53 234 64 250 60 289 69 326 59 368 70 385 68 407 74 436 78 462 75 485 69 498 70 516 61 554 48 612 75 723 43 880 94",
    tone(0x30354e, 0x835461, 0x8ab9cf),
  );
  ridge(
    "M0 85L90 68 121 78 169 66 193 72 212 67 251 76 275 68 316 78 353 69 385 75 403 78 439 82 479 78 513 69 529 71 580 77 630 68 757 52 880 78",
    tone(0x25293c, 0x533f52, 0x5186a2),
  );
  c.restore();
}

// Draw the fixed part once a minute. Only the river surface and traffic
// need continuous updates. The reflection is sampled before adding the bridge.
export function panorama(c, w, h, line, light, sceneWidth, crop) {
  const rng = randomStream(719),
    { tone, day, lights } = light;
  sky(c, w, h, line, light, rng);
  c.save();

  c.translate(-crop, line - 84);
  ridges(c, sceneWidth, tone, light.weather.snow);
  const shoreline = skyline(c, sceneWidth, light);
  c.restore();
  const edge = (x) => line + shoreline(x + crop);
  const horizon = edge(w / 2);
  const mask = new Path2D();
  mask.moveTo(0, h);
  for (let x = 0; x < w + 2; x += 2) mask.lineTo(x, edge(x));
  mask.lineTo(w, h);
  mask.closePath();
  const mirror = document.createElement("canvas");
  mirror.width = Math.ceil(w);
  mirror.height = Math.ceil(h - horizon);
  const surface = mirror.getContext("2d");
  const sx = c.canvas.width / w,
    sy = c.canvas.height / h;
  surface.translate(0, mirror.height);
  surface.scale(1, -1);
  // Reflect each strip at the actual foot of its buildings, including
  // the distant ones visible through the catenary.
  for (let x = 0; x < w; x += 2) {
    const y = 2 * edge(x) - horizon - mirror.height;
    surface.drawImage(c.canvas, x * sx, y * sy, 2 * sx, mirror.height * sy, x, 0, 2, mirror.height);
  }
  c.save();
  c.clip(mask);
  rect(
    c,
    0,
    horizon,
    w,
    h - horizon,
    gradient(c, horizon, h, [
      [0, tone(0x657292, 0xffc99b, 0xc9eaf4)],
      [5 / (h - horizon), tone(0x374666, 0xca8270, 0x74badc)],
      [9 / (h - horizon), tone(0x303244, 0x93625e, 0x90d5ee)],
      [45 / (h - horizon), tone(0x272d41, 0x60414c, 0x4589a5)],
      [1, tone(0x0f1520, 0x272539, 0x15364e)],
    ]),
  );
  for (let d = 0; d < h - horizon; d += 1.25) {
    const depth = d / (h - horizon);
    c.globalAlpha = (0.1 + 0.2 * rng()) * Math.min(1, 0.23 + d / 34);
    const dx = (rng() - 0.5) * (1 + depth * 25);
    c.drawImage(mirror, 0, d, w, 1.23, dx, horizon + d, w, 1.32);
  }
  for (let i = 0; i < w * 2; i++) {
    const x = rng() * w,
      depth = rng();
    c.globalAlpha = 0.03 + 0.18 * rng();
    rect(
      c,
      x,
      horizon + (h - horizon) * depth,
      1 + (4 + depth * 24) * rng(),
      0.32 + 0.62 * depth,
      i % 3 ? "#13263d" : "#ffedcf",
    );
  }
  c.globalAlpha = light.visible;
  glow(c, w * light.x, horizon, 62, light.lunar ? "#c2daff59" : "#ffe0a884");
  c.restore();
  atmosphere(c, w, h, line, light);
  const shade = tone(0x0e1522, 0x2d253a, 0x284960);
  for (let x = 55 - crop; x < w; x += 110) {
    c.save();
    c.globalAlpha = 0.4;
    for (let i = 0; i < 17; i++) rect(c, x - 6 + rng() * 5, line + 48 + i * 1.35, 7 + 9 * rng(), 1.33, shade);
    c.restore();
  }
  c.save();
  c.globalAlpha = 0.48 + 0.32 * day;
  rect(
    c,
    0,
    line + 33,
    w,
    10,
    gradient(c, line + 33, line + 43, [
      [0, "#08182996"],
      [1, "#09193400"],
    ]),
  );
  c.restore();
  if (lights > 0) {
    c.save();
    c.globalAlpha = lights;
    for (let x = 55 - crop; x < w; x += 110) glow(c, x, line + 55, 25, "#ffad4d32");
    c.restore();
  }
}

export function ripples(c, w, h, line, light, t, crop) {
  const depth = h - line - 48,
    rng = randomStream(38923);
  c.save();
  for (let x = 55 - crop; x < w; x += 110) {
    for (let j = 0; j < 24; j++) {
      const d = rng() ** 1.6;
      const wave = Math.sin(t * 1.38 + j + x);
      c.globalAlpha = light.lights * (0.66 + 0.24 * wave) * (1 - d);
      rect(
        c,
        x + wave * 4 + (rng() - 0.5) * (8 + d * 24) - 4,
        line + 50 + d * depth,
        1 + rng() * (5 + d * 9),
        0.94,
        "#ffbf7c",
      );
    }
  }
  const cx = light.x * w;
  for (let j = 0; j < 117; j++) {
    const d = rng(),
      spread = rng() + rng() - 1;
    const wave = Math.sin(t * (0.8 + 1.2 * rng()) + j);
    c.globalAlpha = light.visible * (0.38 + 0.23 * wave) * (1 - Math.abs(spread));
    rect(
      c,
      cx + spread * (19 + 72 * d) + wave * 4,
      line + 50 + d * depth,
      3 + rng() * (6 + d * 14),
      0.5 + d * 0.56,
      light.lunar ? "#c6dfff" : "#ffda8f",
    );
  }
  c.restore();
}
