import { trimPine } from "./celebration.js";
// Same two foreground pine groves as the LCD scene, drawn only on resize
// or a sky change. Use a small cache for the ends of both bridges.
import { randomStream, dot, rect, path } from "./paint.js";
function grove(trees, seed) {
  const rand = randomStream(seed);
  return trees.map(([x, y, h, r, decoration]) => {
    const lean = (rand() - 0.5) * r * 0.56,
      levels = Math.round(3 + h / 19);
    const core = new Path2D(`M${x + lean} ${y - h}L${x + r * 0.49} ${y - h * 0.17}L${x - r * 0.44} ${y - h * 0.18}Z`);
    // Opposite winding on mirrored boughs must not cut holes in the crown.
    const branches = [-1, 1].map(() => ({ crown: new Path2D(), caps: new Path2D(), tips: new Path2D() }));
    for (let j = 0; j < levels; j++) {
      const f = (j + 1) / levels;
      const top = y - h + (h * 0.77 * j) / levels;
      const root = x + lean * (1 - j / levels);
      const width = r * (0.28 + 0.72 * f);
      const base = top + h * (1.05 / levels + 0.062 * rand());
      for (const d of [-1, 1]) {
        const { crown, caps, tips } = branches[d === 1 ? 1 : 0];
        const span = d * width * (0.66 + 0.46 * rand());
        const edge = base + h * (rand() - 0.5) * 0.06;
        const fork = top + (edge - top) * (0.42 + 0.3 * rand());
        const bough = new Path2D(`M${root} ${top} L${root + span * 0.62} ${fork} l${-span * 0.15} 0
            Q${root + span * 0.67} ${edge - 1} ${root + span} ${edge}
            L${root + span * 0.48} ${edge - h * 0.022} l${-span * 0.06} ${h * 0.025}
            L${root - d * 1.3} ${base - h * 0.03} Z`);
        crown.addPath(bough);
        if (j === 0 || rand() > 0.09) {
          caps.addPath(
            new Path2D(`M${root} ${top} L${root + span * 0.62} ${fork}
              L${root + span * 0.47} ${fork} Q${root + span * 0.67} ${edge - 1} ${root + span} ${edge}
              L${root + span * 0.52} ${edge - h * 0.04} L${root} ${fork + h * 0.023}Z`),
          );
          if (rand() > 0.22)
            tips.addPath(
              new Path2D(`M${root} ${top} L${root + span * 0.62} ${fork}
              L${root + span * 0.37} ${fork - 1} L${root} ${top + h * 0.07}Z`),
            );
        }
      }
    }
    return { x, y, h, r, lean, core, branches, decoration, amount: 0.5 + rand() * 0.4 };
  });
}
const woods = [
  grove(
    [
      [17, 84, 37, 16],
      [41, 92, 57, 15],
      [54, 96, 34, 12],
      [74, 111, 47, 14, "compact"],
      [84, 113, 33, 12],
      [33, 99, 34, 14],
      [63, 108, 58, 17, "wide"],
      [100, 121, 12, 6],
      [127, 131, 27, 10],
      [138, 134, 18, 8],
    ],
    723,
  ),
  grove(
    [
      [22, 87, 52, 18],
      [51, 97, 26, 14],
      [77, 108, 35, 14],
      [93, 119, 46, 12, "compact"],
      [67, 104, 74, 17, "wide"],
      [37, 99, 38, 17],
      [60, 110, 22, 11],
      [100, 126, 30, 14],
      [119, 129, 16, 9],
    ],
    5241,
  ),
];
export function makeBanks(width, height, line, light, scale, festive, partyLight) {
  const span = Math.min((width * 217) / 880, 227),
    top = line - 84;
  const bottom = height - top;
  const waterEdges = [
    "L193 150L176 149L159 152L130 153L123 155L96 157L82 161L71 161L66 163L41 168L0 182Z",
    "L168 149L151 153L143 152L121 156L95 159L66 160L55 162L43 161L25 165L0 167Z",
  ];
  const ink = light.tone(0x101113, 0x211a2b, 0x142b37);
  const { tone, weather } = light;
  const snow = tone(0x99b0ce, 0xd8d5e6, 0xedf6ff);
  const cover = Math.max(weather.snow ** 0.82, weather.rime);
  const cache = document.createElement("canvas");
  cache.width = 2 * Math.ceil(span * scale);
  cache.height = Math.ceil(Math.min(bottom, 200) * scale);
  const ctx = cache.getContext("2d");
  ctx.scale(cache.width / 434, cache.height / Math.min(bottom, 200));
  const trunk = tone(0x131b26, 0x402e38, 0x453b31);
  const pine = tone(0x13212d, 0x39323f, 0x17423e);
  const needles = tone(0x263c50, 0x895246, 0x518056);
  const rim = tone(0x83a1bf, 0xffbb70, 0xd0dc79);
  const grass = tone(0x26354a, 0x764b49, 0x81964f);
  const moss = tone(0x19283a, 0x453642, 0x406347);
  const undergrowth = tone(0x101822, 0x292430, 0x183b35);
  const sun = (1 - light.dark) * (light.x - 0.5) * 2;
  for (const side of [0, 1]) {
    ctx.save();
    if (side) {
      ctx.translate(434, 0);
      ctx.scale(-1, 1);
    }
    const waterEdge = waterEdges[side];
    // Continue past the original strip with a low foreshore, letting
    // the water widen naturally below the piers on taller screens.
    ctx.globalAlpha = 0.28;
    ctx.save();
    ctx.translate(0, 1.8);
    path(ctx, "M0 125L217 148" + waterEdge, ink);
    ctx.restore();
    ctx.globalAlpha = 1;
    const exposure = 0.75 + (side ? -1 : 1) * sun * 0.25;
    const shine = (1 - light.dark) * exposure + (light.lunar ? light.visible * 0.46 : 0);
    const rise = ctx.createLinearGradient(86, 79, 62, 126);
    rise.addColorStop(0, grass);
    rise.addColorStop(0.45, moss);
    rise.addColorStop(1, undergrowth);
    path(ctx, "M0 52Q45 52 71 80T122 114Q177 135 217 148" + waterEdge, rise);
    // Cast short, tapered shadows upslope. Leave the railway unobstructed.
    ctx.globalAlpha = 0.15 + 0.48 * shine;
    for (const { x, y, h, r } of woods[side]) {
      const length = h * (0.26 + 0.37 * (1 - light.day));
      path(ctx, `M${x + 2} ${y}l${-length} ${-length * 0.35 - r * 0.2}l${-r * 0.3} ${r * 0.52}Z`, undergrowth);
    }
    ctx.globalAlpha = 1;
    for (const tree of woods[side]) {
      rect(ctx, tree.x - tree.r * 0.062, tree.y - tree.h * 0.26, tree.r * 0.124, tree.h * 0.27, trunk);
      const canopy = ctx.createLinearGradient(tree.x, tree.y - tree.h, tree.x, tree.y);
      canopy.addColorStop(0, needles);
      canopy.addColorStop(0.46, pine);
      canopy.addColorStop(1, undergrowth);
      ctx.fillStyle = canopy;
      ctx.fill(tree.core);
      for (const b of tree.branches) ctx.fill(b.crown);
      const [back, front] = tree.branches;
      ctx.fillStyle = needles;
      const foliage = tree.amount;
      ctx.globalAlpha = 0.23 * foliage;
      ctx.fill(back.caps);
      ctx.globalAlpha = (0.52 + 0.4 * exposure) * foliage;
      ctx.fill(front.caps);
      ctx.fillStyle = rim;
      ctx.globalAlpha = (0.06 + 0.83 * shine) * foliage;
      ctx.fill(front.tips);
      ctx.globalAlpha = (0.06 + 0.28 * light.day) * foliage;
      ctx.fill(back.tips);
      if (cover) {
        ctx.globalAlpha = cover * tree.amount;
        ctx.fillStyle = tone(0x516384, 0x998da5, 0xa0b8d0);
        for (const branch of tree.branches) ctx.fill(branch.caps);
        ctx.fillStyle = snow;
        for (const branch of tree.branches) ctx.fill(branch.tips);
      }
      ctx.globalAlpha = 1;
    }
    if (festive) {
      // The portrait crop trims the outer trees. Use the next pine inwards.
      const decorated = woods[side].find((tree) => tree.decoration === (width < 870 ? "compact" : "wide"));
      trimPine(ctx, decorated, partyLight);
    }
    const slope = "M0 81Q44 90 76 110T132 124Q164 129 211 148" + waterEdge;
    const floor = ctx.createLinearGradient(99, 110, 89, 166);
    floor.addColorStop(0, moss);
    floor.addColorStop(0.49, undergrowth);
    floor.addColorStop(1, ink);
    path(ctx, slope, floor);
    path(
      ctx,
      side
        ? "M0 81Q44 90 76 110T132 124Q166 131 203 147L142 132 129 133 102 124 93 125 81 117 72 118 59 108 33 106 21 94 0 92Z"
        : "M0 81Q44 90 76 110T132 124Q166 131 203 147L160 139 152 140 125 131 104 133 85 117 78 121 63 109 50 108 42 101 0 95Z",
      grass,
    );
    if (cover) {
      ctx.save();
      ctx.globalAlpha = cover;
      path(ctx, "M0 81Q44 90 76 110T132 124Q166 131 203 147L142 132L92 125L54 106L0 94Z", snow);
      ctx.restore();
    }
    const edgeRng = randomStream(side ? 19 : 68);
    ctx.globalAlpha = 0.48;
    for (let i = 0; i < 54; i++) {
      const x = edgeRng() * 194;
      const y = 148 + (side ? 18 : 34) * (1 - x / 210) ** (side ? 1.25 : 2.15) + edgeRng() * 6;
      rect(ctx, x, y, edgeRng() * 13 + 1, 0.62, ink);
    }
    const random = randomStream(side ? 1759 : 4377);
    ctx.globalAlpha = 1;
    for (const [x, y, size] of side
      ? [
          [57, 100, 9],
          [92, 120, 7],
          [137, 129, 4],
          [22, 130, 12],
          [58, 143, 6],
        ]
      : [
          [45, 96, 10],
          [79, 114, 6],
          [116, 126, 5],
          [156, 136, 3],
          [17, 129, 11],
          [49, 137, 6],
          [79, 148, 4],
        ]) {
      for (let i = 0; i < 8; i++) {
        const u = (random() - 0.5) * size * 3,
          v = u * 0.37 + random() * size * 0.5;
        const r = (0.38 + random() * 0.54) * size;
        dot(ctx, x + u, y + v, r, undergrowth);
        dot(ctx, x + u + r * 0.15, y + v - r * 0.34, r * 0.73, moss);
        ctx.globalAlpha = 1 * (0.18 + shine * 0.62);
        dot(ctx, x + u + r * 0.36, y + v - r * 0.71, r * 0.29, grass);
        ctx.globalAlpha = 1;
      }
    }
    for (const [x, y, w] of side
      ? [
          [76, 114, 15],
          [122, 132, 12],
        ]
      : [
          [61, 108, 14],
          [98, 127, 19],
          [135, 134, 10],
        ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(w / 16, w / 16);
      path(ctx, "M-8 1L-5-5 2-6 8-1 6 3-1 4Z", tone(0x1b2532, 0x53404a, 0x4b5c5a));
      path(ctx, "M-5-5L2-6 8-1 1-2Z", tone(0x38455a, 0xad785f, 0xa7a78a));
      path(ctx, "M1-2L8-1 6 3-1 4Z", tone(0x2b394a, 0x81584e, 0x768678));
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  return (c) => {
    for (const side of [0, 1]) {
      c.drawImage(
        cache,
        (side * cache.width) / 2,
        0,
        cache.width / 2,
        cache.height,
        side * (width - span),
        top,
        span,
        Math.min(bottom, 200),
      );
    }
  };
}
