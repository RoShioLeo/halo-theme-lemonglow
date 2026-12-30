// Adapted from FlipCalendar's 江畔列车. All coordinates here are relative
// to the original railway deck. Motion uses visible page time, not wall time.
import { rect, dot, path, randomStream } from "./paint.js";
// Near to far, each line has a track in each direction. The decks and
// overhead equipment overlap at this scale, so draw only the front set.
const bridgeLines = [
  { types: ["local"], rail: 86 },
  { types: ["sleeper", "freight"], rail: 85 },
  { types: ["express"], rail: 84 },
];

const expressLength = (count) => 82 * 2 + 68 * (count - 2);
const couplingGap = 4;
const vehicleColors = [
  "#ddcaa6",
  "#b55040",
  "#6b9eb6",
  "#f1ece2",
  "#e9ab3c",
  "#78968b",
  "#a5adbb",
  "#41516a",
  "#e4e5dd",
];
const color = "#ffca65";

export function createBridge(c, W) {
  const ctx = c;
  const random = randomStream(12777);
  const pick = (items) => items[Math.floor(random() * items.length)];
  // Counts exclude the locomotive on the two hauled services.
  const formations = { express: [8, 8, 16, "8+8"], local: [6], sleeper: [18], freight: [30] };
  function service(type, direction, first = false) {
    const formation = first ? 8 : pick(formations[type]);
    const coupled = formation === "8+8";
    const count = coupled ? 16 : formation;
    const length = coupled
      ? expressLength(8) * 2 + couplingGap
      : type === "express"
        ? expressLength(count)
        : type === "local"
          ? count * 65
          : 57 + count * (type === "freight" ? 54 : 73);
    const speed =
      { express: 98, sleeper: 62, local: 44, freight: 29 }[type] * (0.43 + 0.07 * random()) * Math.min(1, W / 650);
    // Pick each wagon's load or lit windows once, never again during a pass.
    const cars = Array.from({ length: count }, () => {
      if (type === "freight") {
        const a = Math.floor(random() * 6);
        return random() < 0.38 ? [a, Math.floor(random() * 6)] : [a];
      }
      let mask = 0;
      const lit = type === "sleeper" ? 0.4 + 0.32 * random() : 0.78 + 0.22 * random();
      for (let i = 0; i < 9; i++) if (random() < lit) mask |= 1 << i;
      return mask;
    });
    const line = bridgeLines.findIndex((l) => l.types.includes(type));
    return { type, count, coupled, length, speed, direction, line, cars };
  }
  const fill = (x, y, w, h, color) => rect(c, x, y, w, h, color);
  const circle = (x, y, r, color) => dot(c, x, y, r, color);
  const shape = (d, color) => path(c, d, color);
  const dark = "#121925",
    glass = "#202f40",
    cream = "#f2e6c5";
  const containers = ["#bc6047", "#448a93", "#d9b56f", "#8eacb0", "#516e91", "#af4139"];

  function runningGear(x, w) {
    fill(x - 2, 87, w + 2, 2, dark);
    for (const u of [x + 8, x + w - 8]) {
      fill(u - 5, 89, 10, 2, dark);
      circle(u - 3, 90.5, 1.6, "#0a0c10");
      circle(u + 3, 90.5, 1.6, "#0a0c10");
    }
  }
  const contactY = 58.5,
    railY = bridgeLines[0].rail,
    setback = 0.5;
  function railBed(bg) {
    const back = bridgeLines.at(-1).rail - setback;
    rect(bg, 0, back, W, railY - back, "#393e48");
    rect(bg, 0, back, W, 0.55, "#8b979f");
  }
  function overhead(bg) {
    const support = contactY - 9;
    for (let x = 0; x < W; x += 110) {
      rect(bg, x - 0.8, support - 3, 1.6, railY - support + 3, "#1a1b25");
      rect(bg, x - 4, support - 0.7, 10, 1.4, "#20222c");
      path(bg, `M${x} ${support}q55 10 110 0`, null, "#232533", 0.8);
      for (const f of [0.25, 0.5, 0.75]) {
        const y = support + 20 * f * (1 - f);
        rect(bg, x + 110 * f - 0.3, y, 0.6, contactY - y, "#24222c");
      }
    }
    rect(bg, 0, contactY - 0.4, W, 0.8, "#232533");
  }
  function pickup(x, roof, wire, reverse = false) {
    c.save();
    c.translate(x, wire);
    if (reverse) c.scale(-1, 1);
    const height = roof - wire;
    fill(-5, height - 1.1, 10, 1.1, dark);
    path(c, `M1 ${height - 1}L-6 ${height * 0.52}L0 1`, null, dark, 1.2);
    fill(-5, 0, 10, 1.1, dark);
    c.restore();
  }
  function lamps(length) {
    const beam = c.createLinearGradient(length, 0, length + 41, 0);
    beam.addColorStop(0, "#fff5b694");
    beam.addColorStop(1, "#fff5b600");
    path(c, `M${length - 1} 85l42-4v12l-42-6Z`, beam);
    fill(length - 3, 85, 3.5, 2, "#fffadc");
    fill(-0.5, 85, 2.6, 2, "#ff553b");
  }
  function localTrain(tr) {
    for (let i = 0; i < tr.count; i++) {
      const x = i * 65;
      runningGear(x + 1, 63);
      fill(x + 5, 73, 54, 3, "#65717c");
      fill(x + 1, 75, 63, 14, "#d04537");
      fill(x + 1, 78, 63, 7, glass);
      fill(x + 1, 86, 63, 2, cream);
      for (let j = 0; j < 8; j++) fill(x + 5 + j * 7, 79, 5.5, 4, tr.cars[i] & (1 << j) ? "#ffde9f" : "#687078");
      for (const u of [x + 11, x + 46]) {
        fill(u, 77, 8, 12, "#f0b891");
        fill(u + 1, 79, 6, 4, glass);
        fill(u + 3.5, 77, 0.85, 12, "#904b42");
      }
    }
    lamps(tr.length);
  }
  function hauled(tr, offset) {
    const cargo = tr.type === "freight",
      pitch = cargo ? 54 : 73;
    // Keep the full consist in the timetable but draw only visible wagons.
    const first = Math.max(0, Math.floor((-offset - 2) / pitch));
    const end = Math.min(tr.count, Math.ceil((W - offset + 2) / pitch));
    for (let j = first; j < end; j++) {
      const x = j * pitch + 1;
      runningGear(x, pitch - 2);
      if (cargo) {
        fill(x, 87, 52, 2, "#6d5542");
        const boxes = tr.cars[j],
          step = 51 / boxes.length;
        for (let i = 0; i < boxes.length; i++) {
          const k = i * step;
          fill(x + k, 74, step - 1, 13, containers[boxes[i]]);
          fill(x + k, 74, step - 1, 1, "#ffe3b58c");
          for (let u = 2; u < step - 1; u += 3) fill(x + k + u, 76, 1, 10, "#15233247");
          fill(x + k + step - 8, 76, 5, 2, "#ffeeccb0");
        }
      } else {
        fill(x, 74, 71, 15, "#225244");
        fill(x, 74, 71, 2, "#b7bfaf");
        fill(x, 85, 71, 1.6, "#ebc361");
        for (let k = 0; k < 9; k++) {
          fill(x + 7 + k * 6.5, 78, 5, 5, "#172835");
          if (tr.cars[j] & (1 << k)) fill(x + 7.5 + k * 6.5, 78.5, 4, 4, "#ffdba2");
        }
        fill(x + 65, 77, 4.5, 12, "#15392e");
        fill(x + 66, 79, 2.5, 3.5, cream);
      }
    }
    const x = tr.length - 57;
    runningGear(x, 56);
    shape(`M${x} 89V76l5-3h45l6 6v10Z`, cargo ? "#2f749a" : "#a63f37");
    fill(x, 83, 56, 2.3, cream);
    for (let i = 0; i < 6; i++) fill(x + 12 + i * 5, 77, 3.5, 5, glass);
    fill(x + 3, 76, 6, 5, glass);
    shape(`M${x + 45} 76h6l4 5h-10Z`, glass);
    fill(x + 48, 76, 3, 4, "#ffdc94");
    lamps(tr.length);
  }

  // Draw a half set from the central coupling to a streamlined cab.
  function halfTrain(front, cars, windows, offset) {
    const shell = ctx.createLinearGradient(0, 75, 0, 91);
    shell.addColorStop(0, "#fff3d9");
    shell.addColorStop(0.58, "#d6d2c6");
    shell.addColorStop(1, "#857e86");
    for (let j = 0; j < cars; j++) {
      const start = 1 + j * 68,
        width = j === cars - 1 ? 53 : 66;
      const lit = windows[offset + (front ? cars + j : cars - 1 - j)];
      rect(ctx, start, 88, width, 3, "#151622");
      for (const axle of [start + 8, start + width - 10]) {
        rect(ctx, axle - 4, 89, 9, 2.5, "#0b0c12");
        for (const shift of [-2.5, 2.5]) dot(ctx, axle + shift, 91, 1.4, "#090b0e");
      }
      rect(ctx, start - 2, 78, 2, 11, "#262431");
      rect(ctx, start + 10, 74, 14, 2, "#676573");
      rect(ctx, start, 76, width, 13, shell);
      rect(ctx, start, 78, width, 7, "#202330");
      rect(ctx, start, 86, width, 1.8, color);
      for (let i = 0; i < (j === cars - 1 ? 6 : 8); i++) {
        const x = start + 3 + 6.8 * i;
        const on = lit & (1 << i);
        rect(ctx, x, 79.5, 5.25, 4, on ? (i % 3 ? "#ffde9f" : "#f6b574") : "#596573");
        if (on && (i + j) % 3 === 1) dot(ctx, x + 2.7, 83.55, 1.28, "#554045");
      }
      rect(ctx, start + width - 8, 77, 5.8, 11.5, "#898792");
      rect(ctx, start + width - 7, 79, 3.8, 5, "#292a35");
    }
    // Streamlined nose, inset cab glass, running stripe and marker lamps.
    ctx.translate((cars - 2) * 68, 0);
    path(ctx, "M121 76H127C134 76 136 80 141 82Q152 86 150 89L146 90H121Z", shell);
    path(ctx, "M125 78H130Q133 78 142 84H135L131 82H125Z", "#172433");
    path(ctx, "M133 79L139 83H137L132 79Z", "#839caa");
    path(ctx, "M121 86H134L143 87.8H121Z", color);
    path(ctx, "M124 89H150L143 91H124Z", "#30313a");
    // The two facing cabs at a coupling have no active marker lamps.
    if (front ? offset + 2 * cars < windows.length : offset > 0) {
      rect(ctx, 144, 85.9, 4.2, 1.7, "#545766");
      return;
    }
    const lamp = front ? "#fff5cf" : "#ff5441";
    const glow = ctx.createRadialGradient(146, 86.6, 0, 146, 86.6, front ? 12 : 7);
    glow.addColorStop(0, lamp + "be");
    glow.addColorStop(1, lamp + "00");
    rect(ctx, 134, 74, 24, 25, glow);
    rect(ctx, 144, 85.9, 4.2, 1.7, lamp);
    if (front) {
      const beam = ctx.createLinearGradient(147, 0, 182, 0);
      beam.addColorStop(0, "#fff4c664");
      beam.addColorStop(1, "#fff4c600");
      path(ctx, "M147 86L183 82V93H165L147 87Z", beam);
    }
  }

  function express(count, windows, offset = 0) {
    ctx.save();
    ctx.translate(150 + 68 * (count / 2 - 2), 0);
    ctx.save();
    halfTrain(true, count / 2, windows, offset);
    ctx.restore();
    ctx.scale(-1, 1);
    halfTrain(false, count / 2, windows, offset);
    ctx.restore();
  }

  function drawService(tr, x, lights, t) {
    c.save();
    const base = bridgeLines[tr.line].rail - 92 - (tr.direction < 0 ? setback : 0);
    const wire = contactY - base;
    c.translate(tr.direction === 1 ? 0 : W, 0);
    c.scale(tr.direction, 1);
    c.translate(x, 0);
    c.save();
    c.translate(0, base);
    if (tr.type === "express") {
      if (tr.coupled) {
        const joint = expressLength(8);
        fill(joint - 3, 87.5, couplingGap + 6, 2, dark);
        fill(joint + 1, 87, 2, 3, "#343747");
        fill(joint - 1, 87.5, couplingGap + 2, 0.7, "#89919a");
        express(8, tr.cars, 0);
        c.save();
        c.translate(joint + couplingGap, 0);
        express(8, tr.cars, 8);
        c.restore();
      } else {
        express(tr.count, tr.cars);
      }
      // Extra cab length shifts both pickups on the leading coupled unit.
      for (let group = 0; group < tr.count; group += 8) {
        const offset = tr.coupled && group ? expressLength(8) + couplingGap : group * 68;
        const first = offset + 82 + 68 + 29;
        pickup(first, 76, wire);
        pickup(first + 3 * 68 + 10, 76, wire, true);
      }
    } else if (tr.type === "local") {
      localTrain(tr);
      pickup(65 + 32, 73, wire);
      pickup(tr.length - 65 - 32, 73, wire, true);
    } else {
      hauled(tr, x);
      pickup(tr.length - 40, 73, wire);
    }
    c.restore();
    c.globalAlpha = 0.08 + 0.3 * lights;
    const start = 4 + 8 * Math.max(0, Math.ceil((-x - 11) / 8));
    for (let i = start; i < tr.length - 4 && x + i < W + 3; i += 8) {
      const wave = Math.sin((x + i) * 0.13 + t * 2);
      fill(i + wave * 2, 134 + ((i * 17) % 7), 3 + wave * 2, 1, tr.type === "freight" ? "#bacbe1" : "#ffc481");
    }
    c.restore();
  }
  // The shallow view shows just the shoulders between the three barriers.
  const farEdge = 104,
    nearEdge = 112,
    divider = (farEdge + nearEdge) / 2;
  const shoulder = 1.25,
    laneStep = (divider - farEdge - 2 * shoulder) / 3;
  const lampTop = 64,
    wallTop = divider - 3.5,
    railHeight = 3.5;
  // Cache each occluding strip at the same resolution as the bridge.
  function strip(top, bottom) {
    const canvas = document.createElement("canvas");
    canvas.width = 2 * W;
    canvas.height = 2 * (bottom - top);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(2, 0, 0, 2, 0, -2 * top);
    return {
      ctx,
      clear: () => ctx.clearRect(0, top, W, bottom - top),
      draw: () => c.drawImage(canvas, 0, top, W, bottom - top),
    };
  }
  const median = strip(lampTop - 8, divider + 1);
  const railing = strip(nearEdge - railHeight - 1, nearEdge);
  function viaduct(bg, tone, lights) {
    const concrete = tone(0x293044, 0x685463, 0x798d95);
    const shade = tone(0x171d29, 0x3a3341, 0x435968);
    for (let x = 55; x < W; x += 110) {
      rect(bg, x - 11, 131, 22, 3, "#1118276b");
      path(bg, `M${x - 15} 116h30v2l-9 6v8h-12v-8l-9-6Z`, shade);
      path(bg, `M${x - 14} 117h7l5 6v8h-4v-7Z`, concrete);
      rect(bg, x - 9, 130, 18, 2, concrete);
    }
    const trim = tone(0x536278, 0x947071, 0xabbabd);
    const cap = tone(0x8391a2, 0xd6ac8f, 0xd5ded9);
    function guardrail(ctx, edge) {
      const top = edge - railHeight,
        near = edge === nearEdge;
      rect(ctx, 0, edge - 1, W, 1, concrete);
      for (let x = 0; x < W; x += 13.75) {
        rect(ctx, x, top + 0.5, 1.25, railHeight - 1.5, near ? trim : shade);
      }
      rect(ctx, 0, top, W, 1, shade);
      rect(ctx, 0, top, W, 0.75, near ? trim : concrete);
    }
    railing.clear();
    guardrail(railing.ctx, nearEdge);
    guardrail(bg, farEdge);
    rect(bg, 0, farEdge, W, nearEdge - farEdge, tone(0x191e2b, 0x39323d, 0x364954));
    rect(bg, 0, nearEdge, W, 5, shade);
    rect(bg, 0, nearEdge + 1, W, 2.5, concrete);
    rect(bg, 0, 116.2, W, 0.8, "#0b1021a0");
    const lamps = lights;
    median.clear();
    const poles = median.ctx;
    // Concrete divider with recessed joints and a shadow on the near lanes.
    rect(poles, 0, divider, W, 0.75, "#0b132093");
    rect(poles, 0, wallTop, W, divider - wallTop, tone(0x505562, 0x926e65, 0x9d9f99));
    rect(poles, 0, wallTop, W, 0.75, cap);
    rect(poles, 0, divider - 1, W, 1, concrete);
    for (let x = 0; x < W; x += 27.5) {
      rect(poles, x, wallTop + 0.75, 0.5, divider - wallTop - 0.75, shade);
      rect(poles, x + 12.5, wallTop + 1, 2.5, 1, "#ffa835");
    }
    for (let x = 55; x < W; x += 110) {
      const top = lampTop;
      rect(poles, x - 0.6, top, 1.2, wallTop - top, shade);
      rect(poles, x - 0.55, top, 0.5, wallTop - top, trim);
      rect(poles, x - 1.25, wallTop - 2, 2.5, 2, shade);
      rect(poles, x - 2, wallTop - 0.75, 4, 0.75, trim);
      rect(poles, x - 2.3, top - 1, 4.6, 1.45, shade);
      if (!lamps) continue;
      poles.globalAlpha = lamps;
      const glow = poles.createRadialGradient(x, top + 0.65, 0, x, top + 0.65, 7);
      glow.addColorStop(0, "#ffd990a0");
      glow.addColorStop(0.42, "#ffbf6342");
      glow.addColorStop(1, "#ffcf7700");
      rect(poles, x - 7, top - 7, 14, 15, glow);
      rect(poles, x - 1.85, top, 3.7, 1.1, "#fff2c4");
      rect(poles, x - 0.25, top + 1, 0.5, wallTop - top - 3, "#ffda9c83");
      const pool = bg.createLinearGradient(x - 24, 0, x + 24, 0);
      pool.addColorStop(0, "#ffbb6900");
      pool.addColorStop(0.5, "#ffca7d60");
      pool.addColorStop(1, "#ffbb6900");
      bg.globalAlpha = lamps;
      rect(bg, x - 24, farEdge, 48, nearEdge - farEdge, pool);
      rect(poles, x - 24, wallTop, 48, divider - wallTop, pool);
      bg.globalAlpha = poles.globalAlpha = 1;
    }
  }
  // Four lanes on each carriageway, painted back-to-front for natural occlusion.
  const lanes = Array.from({ length: 8 }, (_, i) => {
    const direction = i < 4 ? -1 : 1;
    const y = (i < 4 ? farEdge : divider) + shoulder + (i % 4) * laneStep;
    return {
      direction,
      y,
      scale: 0.91 + i * 0.013,
      speed: 12 + random() * 16,
      phase: random(),
      cars: Array.from({ length: Math.max(1, Math.floor(W / 580)) }, () => {
        const kind = pick(["car", "van", "car", "car", "bus", "truck", "car"]);
        return { kind, size: { car: 19, van: 23, bus: 34, truck: 29 }[kind], paint: pick(vehicleColors) };
      }),
    };
  });
  function vehicle(x, y, direction, scale, { kind, size: w, paint }, lights) {
    const van = kind === "van";
    c.save();
    c.translate(x, y);
    c.scale(direction * scale, scale);
    fill(-1, -1.7, w + 2, 2.3, "#11182098");
    if (kind === "bus") {
      fill(0, -10, w, 8.5, paint);
      fill(0, -10, w, 1, cream);
      fill(1, -8.5, w - 2, 4, glass);
      for (let i = 0; i < 7; i++) {
        const x = 2 + i * 4;
        fill(x, -8, 3, 3, "#9aadba");
        c.globalAlpha = lights;
        fill(x, -8, 3, 3, "#ffda97");
        c.globalAlpha = 1;
      }
      fill(w - 5, -8.5, 3, 6.5, glass);
    } else if (kind === "truck") {
      fill(0, -10, 19, 8, paint);
      fill(0, -10, 19, 1, "#fffad78c");
      shape("M20 -2v-7h6l3 4v3Z", cream);
      shape("M23 -8h3l2 3h-5Z", glass);
    } else {
      shape(van ? "M0 -1.5v-7h15l4 4 4 .8v2.2Z" : "M0 -1.5v-3l3-.6 3-2.5h6l3 3 4 1v2.1Z", paint);
      shape(van ? "M2 -7.5h12l3 3H2Z" : "M4 -4.8l2.4-2h5l2 2Z", glass);
      fill(9, -7.3, 0.8, 2.8, paint);
    }
    for (const u of [4, w - 4]) {
      circle(u, -1.6, 1.65, dark);
      circle(u, -1.6, 0.7, "#aab1ad");
    }
    c.globalAlpha = 0.62 + 0.38 * lights;
    fill(0, -4, 2, 1.4, "#ff5845");
    fill(w - 2, -3.8, 2, 1.3, "#fff0c1");
    c.globalAlpha = lights;
    if (lights > 0) {
      const beam = c.createLinearGradient(w, 0, w + 13, 0);
      beam.addColorStop(0, "#fff1c477");
      beam.addColorStop(1, "#fff1c400");
      path(c, `M${w - 1} -3.8l14 .5v3l-14-2Z`, beam);
    }
    c.globalAlpha = 0.16 * lights;
    fill(-5, -0.7, 7, 0.8, "#ff7255");
    fill(w - 2, -0.7, 11, 0.8, "#fff1c4");
    c.restore();
  }
  function drawDeck(bg, tone, lights) {
    railBed(bg);
    // The footings of the farther bridge disappear behind the road deck.
    const pier = tone(0x171a24, 0x211e29, 0x354f60);
    const face = tone(0x313040, 0x51414b, 0x7896a1);
    for (let u = 110; u < W; u += 110) {
      rect(bg, u - 5, 93, 10, 17, pier);
      rect(bg, u - 5, 96, 3, 14, face);
      path(bg, "M" + (u - 11) + " 93h22v3l-6 3h-10l-6-3Z", pier);
    }
    rect(bg, 0, 86, W, 8, "#10131c");
    rect(bg, 0, 88, W, 4, tone(0x29293a, 0x40303e, 0x3b5d70));
    rect(bg, 0, 86, W, 1, tone(0x7c6461, 0xc58e72, 0x9fb3ba));
    for (let u = 0; u < W; u += 11) rect(bg, u, 88, 1.3, 4, "#141824ad");
    viaduct(bg, tone, lights);
  }
  // Lead with a visible cab even on the first (or reduced-motion) frame.
  const services = [
    service("express", 1, true),
    service("local", -1),
    service("sleeper", 1),
    service("express", -1),
    service("freight", 1),
    service("local", -1),
  ];
  let cycle = 0;
  for (const tr of services) {
    tr.start = cycle;
    tr.duration = (W + tr.length + 96) / tr.speed;
    cycle += tr.duration + 5 + random() * 6;
  }
  const offset = (W * 0.62 + 48) / services[0].speed;
  function drawTraffic(seconds, lights) {
    const time = (offset + seconds) % cycle;
    for (const tr of services) {
      const dt = time - tr.start;
      if (dt >= 0 && dt < tr.duration) drawService(tr, dt * tr.speed - tr.length - 48, lights, seconds);
    }
    overhead(c);
    for (const lane of lanes) {
      if (lane === lanes[4]) median.draw();
      const { direction, scale, y, speed, phase, cars } = lane;
      const distance = W + 138;
      cars.forEach((car, i) => {
        const u = ((phase + i / cars.length + (seconds * speed) / distance) % 1) * distance - 65;
        vehicle(direction > 0 ? u : W - u, y, direction, scale, car, lights);
      });
    }
    railing.draw();
  }
  return { drawDeck, drawTraffic };
}
