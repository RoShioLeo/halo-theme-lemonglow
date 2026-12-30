// The waterfront retains the two landmarks and the open centre of the LCD scene.
import { randomStream, rect, dot, path } from "./paint.js";
const color = "#ffca65";
const districts = [
  // Hazy second row, seen through the gaps between the waterfront towers.
  [
    [83, 24, 28],
    [110, 23, 42],
    [136, 18, 34],
    [151, 18, 46],
    [176, 22, 26],
    [207, 18, 27],
    [227, 25, 23],
    [242, 21, 39],
    [265, 26, 22],
    [278, 16, 28],
    [309, 18, 25],
    [319, 23, 33],
    [335, 21, 20],
    [356, 21, 28],
    [371, 16, 24],
    [508, 24, 27],
    [521, 19, 31],
    [536, 18, 26],
    [567, 25, 38],
    [585, 23, 30],
    [607, 23, 53],
    [622, 19, 49],
    [647, 24, 51],
    [672, 17, 72],
    [693, 29, 45],
    [734, 19, 58],
    [748, 26, 32],
    [779, 18, 38],
    [806, 28, 33],
  ],
  // Different silhouettes on each shore, with an open reach in the centre.
  [
    [88, 16, 33],
    [105, 15, 24],
    [127, 17, 53, "step"],
    [147, 14, 36, "ribs"],
    [164, 15, 27],
    [186, 11, 79, "spire"],
    [201, 16, 22],
    [218, 16, 17],
    [237, 22, 18],
    [254, 19, 29, "ribs"],
    [271, 16, 24],
    [301, 17, 19],
    [316, 17, 40],
    [330, 23, 27],
    [351, 20, 23],
    [365, 20, 16],
    [518, 14, 26],
    [528, 20, 20],
    [545, 20, 32],
    [558, 19, 24],
    [578, 17, 44, "ribs"],
    [597, 18, 29],
    [613, 19, 33],
    [630, 20, 57, "step"],
    [649, 20, 36],
    [673, 24, 63, "slope"],
    [695, 14, 42, "ribs"],
    [719, 23, 66, "crown"],
    [738, 13, 35],
    [758, 16, 43, "step"],
    [777, 14, 28],
    [800, 19, 34, "ribs"],
  ],
  // Lower blocks in front break up the base of the skyline.
  [
    [110, 22, 14],
    [137, 26, 20],
    [164, 23, 16],
    [188, 22, 22],
    [204, 22, 12],
    [262, 30, 11],
    [324, 32, 11],
    [569, 30, 14],
    [623, 29, 19],
    [682, 23, 20],
    [707, 21, 14],
    [742, 28, 17],
    [772, 18, 23],
    [791, 12, 14],
  ],
];
const towers = districts.flatMap((lots, row) =>
  lots.map(([x, w, h, style], index) => {
    const scale = Math.min(1.12, Math.abs(x - 440) / 298) * (row === 0 ? 0.84 : 1);
    if (style === "spire") return { x, w, h, style, row, scale };
    const rng = randomStream(713 + x * 281 + row * 9781);
    const inset = style === "step" ? 3 : style === "crown" ? 5 : 0;
    const cut = style === "slope" ? 10 : inset ? 8 : 0;
    const shape = new Path2D(
      "M0 " +
        h +
        "V" +
        cut +
        (inset ? "H" + inset + "V0H" + (w - inset) + "V" + cut + "H" + w : "L" + w + " 0") +
        "V" +
        h +
        "Z",
    );
    const offices = x > 440 && h >= 32;
    const windows = [];
    for (let u = 2; u < w - 2; u += 4)
      for (let v = 3; v < h - 2; v += 4.5) {
        if (rng() < (offices ? 0.3 : 0.24)) windows.push({ u, v, order: rng(), warm: rng() > 0.21 });
      }
    return {
      x,
      w,
      h,
      style,
      row,
      scale,
      inset,
      cut,
      shape,
      offices,
      windows,
      setback: !style && rng() < 0.55,
      shade: index % 3,
    };
  }),
);

export function skyline(bg, width, { tone, day, dark, lights, city }) {
  const W = 880;
  const ratio = width / W;
  const compact = width < 600;
  const aperture = 1 / ratio;
  // The LCD horizon is only 2.5 units above the rail bed.
  const railTop = 83.5,
    horizon = railTop - 2.5,
    mouth = 47;
  const bankDepth = (x) => Math.min(1, Math.max(0, (Math.abs(x - W / 2) - mouth) / (W / 2 - mouth)));
  function shoreline(x) {
    const d = bankDepth(x);
    const bend = Math.sin(Math.PI * d) * (0.034 * Math.sin(x * 0.03) + 0.012 * Math.sin(x * 0.057));
    return horizon + (88 - horizon) * (d + bend);
  }

  const promenade = [];
  for (const side of [-1, 1]) {
    // Equal intervals along the banks project to closer spacing downstream.
    for (let range = 390; range > 60; range /= 1.124) {
      const x = W / 2 + side * range;
      const d = bankDepth(x);
      promenade.push({ x, y: shoreline(x), scale: 0.15 + 0.85 * d });
    }
  }
  // Project each riverside block at the same scale in both dimensions.
  bg.save();
  bg.scale(ratio, 1);
  // Low urban glow sits behind the buildings, following the occupied floors.
  if (lights) {
    bg.save();
    bg.translate(0, 76);
    bg.scale(1, 0.46);
    for (const x of [153, 714]) {
      const halo = bg.createRadialGradient(x, 0, 4, x, 0, 126);
      halo.addColorStop(0, "#ffae74aa");
      halo.addColorStop(0.6, "#f5997342");
      halo.addColorStop(1, "#eaa5a000");
      bg.globalAlpha = lights * (0.16 + 0.54 * city.homes);
      rect(bg, x - 126, -126, 252, 150, halo);
    }
    bg.restore();
  }
  const glassFaces = [
    tone(0x292f44, 0x594655, 0x63889e),
    tone(0x161c2b, 0x292636, 0x294964),
    tone(0x131926, 0x332c37, 0x38556a),
  ];
  const skyLight = tone(0x69799b, 0xffb072, 0xbce6fb);
  const highLight = tone(0x49526b, 0xffd99a, 0xf4fcff);
  const sunlit = 0.24 + 0.35 * day + 0.29 * (1 - day - dark);
  for (const tower of towers) {
    const { x, w, h, style, row, inset, cut, shape, offices, windows, setback, shade } = tower;
    if (compact && row === 1 && !style && shade === 1) continue;
    const scale = tower.scale;
    // Both banks have a narrow river-facing side. Vertical lines stay plumb.
    const foot = shoreline(x) - 0.8 * scale;
    bg.save();
    bg.translate(x, foot - h * scale);
    bg.scale((x < 440 ? -1 : 1) * scale * aperture, scale);
    bg.translate(-w / 2, 0);
    const face = glassFaces[row];
    if (setback) rect(bg, w * 0.27, -2.2, w * 0.42, 3, face);
    if (style === "spire") {
      const silver = tone(0x475066, 0xd59b79, 0x90b0bf);
      path(bg, "M-3 79Q4 48 3.6 24H7.4Q7 48 14 79Z", face);
      path(bg, "M-3 79Q4 48 3.6 24H5.4V79Z", silver);
      rect(bg, 4, 10, 3, 16, face);
      rect(bg, 4.85, 0, 1.25, 12, face);
      rect(bg, 5, 0, 0.55, 13, silver);
      path(bg, "M-3 17L2 14H9L14 17H15L12 22L8 26H3L-1 22L-4 17Z", face);
      rect(bg, -3, 18, 17, 1.4, silver);
      rect(bg, -1, 21, 13, 1.4, silver);

      bg.globalAlpha = city.crown * lights;
      rect(bg, -3, 18, 17, 1.4, "#ffcb86");
      rect(bg, 0, 22, 11, 1, "#fff4ce");
      rect(bg, 4.9, 28, 1, 20, "#ffb27288");
      bg.globalAlpha = 1;
      dot(bg, 5.5, 0, 1.16, "#ec7556");
      bg.restore();
      continue;
    }
    bg.fillStyle = face;
    bg.fill(shape);
    bg.save();
    bg.clip(shape);
    const seam = w * (0.25 + 0.055 * shade);
    bg.globalAlpha = sunlit * (0.78 + 0.11 * shade);
    rect(bg, 0, 0, seam, h, skyLight);
    bg.globalAlpha = sunlit * 0.8;
    rect(bg, seam, 0, 0.8, h, highLight);
    bg.globalAlpha = 0.12 + 0.08 * shade;
    rect(bg, w * 0.74, 0, w * 0.26, h, "#0e192b");
    if (row === 1) {
      const glint = bg.createLinearGradient(0, 0, 0, h);
      glint.addColorStop(0, "#c3e4ff88");
      glint.addColorStop(0.85, "#82b6d800");
      bg.globalAlpha = day * (0.44 + 0.16 * shade);
      rect(bg, 0, 0, w, h, glint);
      bg.globalAlpha = 0.13 + 0.14 * day;
      if (style === "ribs" || style === "crown") {
        for (let u = 2; u < w; u += 3.5) rect(bg, u, 0, 1.3, h, "#0a1629");
      } else {
        for (let v = 3; v < h; v += 4.5) rect(bg, 0.7, v, w - 1.4, 1.6, "#0c213a");
      }
    }
    const occupancy = offices ? city.offices : city.homes;
    for (const { u, v, order, warm } of windows) {
      const on = Math.max(0, Math.min(1, (occupancy * 1.05 - order) / 0.05));
      bg.globalAlpha = on * lights * (row === 0 ? 0.46 : 0.94) * (0.44 + 0.54 * scale);
      rect(bg, u, v, offices ? 2.6 : 1.9, 1.7, warm ? "#ffda99" : "#bbdffc");
    }
    bg.restore();
    bg.globalAlpha = 0.3 + 0.36 * (1 - dark);
    if (style === "slope") {
      path(bg, "M0 " + cut + "L" + w + " 0", null, highLight, 1.1);
    } else {
      rect(bg, inset, 0, w - inset * 2, 1, highLight);
      if (inset) {
        rect(bg, 0, cut, inset, 1, highLight);
        rect(bg, w - inset, cut, inset, 1, highLight);
      }
    }

    if (style === "step") {
      bg.globalAlpha = city.crown * lights * 0.7;
      rect(bg, inset, 0, w - inset * 2, 1.12, "#ffce94");
    }
    if (style === "slope") {
      bg.globalAlpha = city.crown * lights * 0.72;
      path(bg, "M0 " + cut + "L" + w + " 0V" + h * 0.42, null, "#a7d5ff", 1.05);
    }
    if (style === "crown") {
      bg.globalAlpha = city.crown * lights * 0.55;
      rect(bg, inset, 0, 0.78, h * 0.66, "#ffcb81");
      rect(bg, w - inset - 0.78, 0, 0.78, h * 0.66, "#ffcb81");
      bg.globalAlpha = 1;
      rect(bg, w / 2 - 0.7, -8, 1.4, 8, face);
      dot(bg, w / 2, -8, 1.4, color);
      bg.globalAlpha = city.crown;
      rect(bg, inset, 0, w - inset * 2, 1.8, color);
      rect(bg, 0, cut, w, 0.85, color);
    }
    bg.restore();
  }

  const bank = tone(0x1b2030, 0x282534, 0x436875);
  const leaves = tone(0x18212b, 0x302d39, 0x386458);
  const foliage = tone(0x212a39, 0x473844, 0x67926f);
  const quay = tone(0x62554c, 0xb5876d, 0xc9bf9e);
  const plants = randomStream(29017);
  for (const side of [-1, 1]) {
    // Start on land at either side of the opening, never across the channel.
    for (let offset = mouth + 2; offset < W / 2;) {
      const x = W / 2 + side * offset,
        d = bankDepth(x),
        scale = 0.11 + 0.89 * d;
      const y = shoreline(x),
        r = scale * (2.5 + plants() * 4.3);
      bg.globalAlpha = 0.44 + 0.56 * Math.sqrt(d);
      rect(bg, x - r, y - 3.4 * scale, 2 * r, 4 * scale, bank);
      dot(bg, x, y - 2.8 * scale - r * 0.5, r, foliage);
      dot(bg, x + scale, y - 2.2 * scale, r * 0.94, leaves);
      offset += r * (0.84 + 0.7 * plants());
    }
    bg.globalAlpha = 1;
    for (let u = mouth; u < W / 2; u += 2) {
      const x = W / 2 + side * u,
        y = shoreline(x),
        d = bankDepth(x);
      const left = side < 0 ? x - 2 : x;
      rect(bg, left, y - 2.3 * d, 2.1, 2.3 * d + 1, bank);
      rect(bg, left, y - 2.3 * d, 2.1, 0.95 * d, quay);
    }
  }
  for (const { x, y, scale: s } of promenade) {
    rect(bg, x - 0.5 * s, y - 8 * s, s, 7 * s, bank);
    bg.globalAlpha = (0.15 + 0.85 * lights) * (0.35 + 0.65 * s);
    dot(bg, x, y - 8 * s, 3 * s, "#ffae5259");
    dot(bg, x, y - 8 * s, 1.22 * s, "#ffdfa4");
    bg.globalAlpha = 1;
  }

  bg.restore();
  return (x) => shoreline(x / ratio) - 84;
}
