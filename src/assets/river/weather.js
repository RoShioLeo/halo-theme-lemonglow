import { bridgeWeather } from "./timetable.js";
import { dot, rect, gradient, randomStream } from "./paint.js";

// Same rounded Hangzhou point and condition codes used by FlipCalendar.
// Only the condition is needed; no geolocation, credentials or referral URL.
const endpoint = "https://api.open-meteo.com/v1/forecast?latitude=30.3&longitude=120.2&current=weather_code";
const lifetime = 15 * 60 * 1000;
const cacheKey = "lemonslice-river-hangzhou-v1";
const codes = new Set([
  0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99,
]);
const valid = (code) => codes.has(code);

export function observeWeather(update) {
  let stored,
    busy = false,
    due = 0;
  try {
    stored = JSON.parse(localStorage.getItem(cacheKey));
  } catch {
    /* Optional cache */
  }
  const age = Date.now() - stored?.time;
  if (valid(stored?.code) && age >= 0 && age < lifetime) {
    due = stored.time + lifetime;
    update(stored.code);
  }
  return async () => {
    const now = Date.now();
    if (busy || (due > now && due - now <= lifetime)) return;
    busy = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    let code;
    try {
      const response = await fetch(endpoint, {
        signal: controller.signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
      });
      if (!response.ok) throw new Error("Unavailable weather");
      code = (await response.json()).current?.weather_code;
      if (!valid(code)) throw new Error("Bad condition");
      stored = { time: now, code };
      try {
        localStorage.setItem(cacheKey, JSON.stringify(stored));
      } catch {
        /* Storage may be disabled. */
      }
      due = now + lifetime;
    } catch {
      due = now + 5 * 60 * 1000;
      const age = now - stored?.time;
      code = age >= 0 && age < 4 * lifetime && valid(stored?.code) ? stored.code : null;
    } finally {
      clearTimeout(timeout);
      busy = false;
    }
    update(code);
  };
}

export function sceneryWeather(code) {
  const wx = bridgeWeather(code);
  const drizzle = code >= 51 && code <= 57;
  const shower = code >= 80 && code <= 86;
  const ice = [56, 57, 66, 67].includes(code);
  const rain =
    {
      51: 0.12,
      53: 0.25,
      55: 0.43,
      56: 0.19,
      57: 0.39,
      61: 0.32,
      63: 0.61,
      65: 1,
      66: 0.42,
      67: 0.87,
      80: 0.35,
      81: 0.66,
      82: 1,
      95: 0.73,
      96: 0.81,
      97: 1,
      99: 1,
    }[code] ?? wx.rain;
  const snow = { 71: 0.23, 73: 0.57, 75: 1, 77: 0.18, 85: 0.41, 86: 0.9 }[code] ?? 0;
  const storm = wx.thunder * (code === 95 || code === 96 ? 0.76 : 1);
  return {
    ...wx,
    rain,
    snow,
    storm,
    drizzle: +drizzle,
    shower: +shower,
    grains: +(code === 77),
    frost: code === 48 ? 1 : ice ? 0.5 + rain * 0.45 : 0.42 * snow,
    rime: code === 48 ? 0.9 : ice ? 0.32 + 0.35 * rain : 0,
    cloud: shower ? 0.68 : code === 1 ? 0.13 : code === 2 ? 0.46 : wx.cloud,
    dim: Math.min(1, 0.56 * rain + 0.5 * storm) * (shower ? 0.6 : 1),
    damp: Math.min(1, rain * 1.22 + (drizzle ? 0.13 : 0)),
  };
}

export function weatherLight(light, wx) {
  return {
    ...light,
    lights: Math.min(1, light.lights + wx.cloud * 0.16 + wx.fog * 0.4 + wx.dim * 0.6 + wx.snow * 0.22),
    visible: light.visible * (1 - wx.cloud),
    weather: wx,
  };
}

// Tint the sky without changing sunrise, sunset or the lunar path.
export function cloudCover(c, w, line, light) {
  const wx = light.weather;
  if (!wx.cloud) return;
  const { tone } = light;
  c.save();
  c.globalAlpha = wx.cloud;
  rect(
    c,
    0,
    0,
    w,
    line,
    gradient(c, 0, line, [
      [0, tone(0x111a29, 0x3d4051, 0x50728e)],
      [0.6, tone(0x2b3549, 0x836e81, 0x97aebb)],
      [1, tone(0x515063, 0xc49785, 0xe2e7e4)],
    ]),
  );
  if (wx.dim) {
    c.globalAlpha = wx.dim;
    rect(
      c,
      0,
      0,
      w,
      line,
      gradient(c, 0, line, [
        [0, "#081124"],
        [1, "#3c5271"],
      ]),
    );
  }
  c.globalAlpha = wx.snow * 0.54 + wx.fog * 0.78;
  rect(c, 0, 0, w, line, tone(0x475975, 0xad99a1, 0xd9e7e9));
  c.restore();
}

export function atmosphere(c, w, h, line, light) {
  const { weather: wx, tone } = light;
  if (!wx.cloud) return;
  c.save();
  c.globalAlpha = 0.13 * wx.cloud + 0.44 * wx.fog + 0.18 * wx.snow;
  rect(
    c,
    0,
    line - 98,
    w,
    100,
    gradient(c, line - 98, line, [
      [0, "#9ea8bf00"],
      [1, tone(0x596077, 0x94858a, 0xc4d2d6)],
    ]),
  );
  c.globalAlpha = 0.3 * wx.damp + 0.46 * wx.fog + 0.24 * wx.snow;
  rect(c, 0, line + 1, w, h - line, tone(0x212c42, 0x564b61, 0x5c788e));
  c.restore();
}

// The original rain and snow fields extended to the full hero height.
export function createPrecipitation(ctx, W, H, line) {
  const rng = randomStream(381729);
  const particles = Array.from({ length: Math.round(Math.min(680, (W * H) / 670)) }, () => {
    const depth = rng(),
      speed = 126 + depth * 116 + rng() * 46;
    return {
      x: rng() * (W + 32),
      phase: rng(),
      depth,
      opacity: 0.65 + 0.35 * rng(),
      speed,
      slope: 0.17 + rng() * 0.11,
      streak: 0.58 + rng() * 0.8,
      water: line + 51 + rng() * (H - line - 54),
      lifetime: 0.18 + rng() * 0.19,
      drift: 4 + 8 * rng(),
      flutter: 0.65 + 1.45 * rng(),
      fall: 10 + depth * 21 + rng() * 12,
      radius: 0.42 + depth * depth * (0.75 + rng() * 0.93),
    };
  });
  const wrapX = (x) => (((x % (W + 32)) + (W + 32)) % (W + 32)) - 16;
  const breeze = (t) => 9 * Math.sin(t * 0.76) + 4 * Math.sin(t * 1.37 + 0.3);
  // Integrate the changing wind and fall speed. Multiplying the entire
  // running time by a new speed would teleport every drop on a weather change.
  let previousT,
    fall = 0,
    travel = 0,
    snowTime = 0;
  return (t, wx, light) => {
    const dt = previousT === undefined ? 0 : t - previousT;
    previousT = t;
    const speedFactor = 1 - 0.48 * wx.drizzle + 0.28 * wx.storm;
    const slopeFactor = 1 + wx.storm + 0.3 * wx.shower;
    fall += dt * speedFactor;
    travel += dt * speedFactor * slopeFactor;
    snowTime += dt * (1 + wx.grains * 1.9);
    if (wx.fog) {
      for (let i = 0; i < 3; i++) {
        const x = ((t * (3 + i) + i * 521) % 1570) - 345,
          y = line - 35 + i * 26;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, 0.085);
        const drift = ctx.createRadialGradient(0, 0, 1, 0, 0, 350);
        drift.addColorStop(0, light.dark > 0.6 ? "#98a7bf6b" : "#edf2f4b0");
        drift.addColorStop(1, "#e8f1ff00");
        ctx.globalAlpha = wx.fog;
        rect(ctx, -350, -350, 700, 700, drift);
        ctx.restore();
      }
    }
    if (wx.rain) {
      ctx.save();
      ctx.strokeStyle = "#daeaff";
      const wind = breeze(t),
        gust = (wind - breeze(t - 0.03)) / 0.03;
      for (let i = 0; i < wx.rain * particles.length; i++) {
        const p = particles[i],
          speed = p.speed * speedFactor;
        const slope = p.slope * slopeFactor;
        const period = p.water + 18 + p.speed * p.lifetime;
        const y = ((fall * p.speed + p.phase * period) % period) - 18;
        const origin = p.x - travel * p.speed * p.slope;
        const angle = slope + gust / speed;
        const alpha = p.opacity * Math.min(1, wx.rain * 7);
        if (y < p.water) {
          const x = wrapX(origin - wind);
          const length = (2.7 + wx.rain * 4 + p.depth * 4 + wx.storm * 3) * p.streak * (1 - 0.4 * wx.drizzle);
          ctx.globalAlpha = alpha * (0.14 + 0.37 * p.depth);
          ctx.lineWidth = 0.55 + 0.62 * p.depth;
          ctx.beginPath();
          ctx.moveTo(x + length * angle, y - length);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else {
          // Anchor each ripple to its own impact, only on exposed water.
          const age = (y - p.water) / speed,
            at = t - age;
          const x = wrapX(origin + age * speed * slope - breeze(at));
          if (x < W * 0.25 || x > W * 0.75 || p.depth < 0.31) continue;
          const progress = (y - p.water) / (p.speed * p.lifetime);
          ctx.globalAlpha = (1 - progress) * alpha * 0.68;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.ellipse(x, p.water, 0.7 + progress * (3 + 4 * p.depth), 0.35 + progress, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    for (const hail of [false, true]) {
      const count = hail ? wx.hail * 82 : wx.snow * particles.length;
      if (!count) continue;
      const wind = breeze(t);
      for (let i = 0; i < count; i++) {
        const p = particles[i],
          phase = p.phase * 6.283;
        const sway = Math.sin(t * p.flutter + phase) * p.drift * 0.48;
        const x = hail ? p.x - t * p.slope * p.speed - wind : p.x + t * p.drift + wind * (0.55 + p.depth * 0.66) + sway;
        const y = ((p.phase * (H + 10) + (hail ? t * p.speed : snowTime * p.fall)) % (H + 10)) - 5;
        ctx.globalAlpha = (0.24 + p.depth * 0.52) * p.opacity;
        dot(ctx, wrapX(x), y, p.radius * (hail ? 1.3 : 0.83 + 0.45 * wx.snow - 0.31 * wx.grains), "#f2fbff");
      }
      ctx.globalAlpha = 1;
    }
  };
}
