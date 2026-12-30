// Port of FlipCalendar/railway.js. The 880-unit timetable is independent of
// viewport size, rendering speed and the time at which the page was opened.
// Near to far, each line has a track in each direction. The decks and
// overhead equipment overlap at LCD scale, so draw only the front set.
export const bridgeLines = [
  { types: ["local"], rail: 86 },
  { types: ["sleeper", "freight"], rail: 85 },
  { types: ["express"], rail: 84 },
];

export const expressLength = (count) => 82 * 2 + 68 * (count - 2);
export const couplingGap = 4;

// Local display time, with a repeatable timetable for each calendar day.
export function bridgeTimetable(date) {
  let seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trains = [];
  const pick = (items) => items[Math.floor(random() * items.length)];
  // Counts exclude the locomotive on the two hauled services.
  // Keep the 8/16 split and the timetable's random sequence unchanged.
  const formations = { express: [8, 8, 16, "8+8"], local: [6], sleeper: [18], freight: [30] };
  function service(type, direction, night) {
    const formation = pick(formations[type]);
    const coupled = formation === "8+8";
    const count = coupled ? 16 : formation;
    const length = coupled
      ? expressLength(8) * 2 + couplingGap
      : type === "express"
        ? expressLength(count)
        : type === "local"
          ? count * 65
          : 57 + count * (type === "freight" ? 54 : 73);
    const speed = { express: 98, sleeper: 62, local: 44, freight: 29 }[type] * (0.86 + 0.28 * random());
    // Pick each wagon's load or lit windows once, never again during a pass.
    const cars = Array.from({ length: count }, () => {
      if (type === "freight") {
        const a = Math.floor(random() * 6);
        return random() < 0.38 ? [a, Math.floor(random() * 6)] : [a];
      }
      let mask = 0;
      const lit = type === "sleeper" ? (night ? 0.22 : 0.58) + 0.32 * random() : 0.78 + 0.22 * random();
      for (let i = 0; i < 9; i++) if (random() < lit) mask |= 1 << i;
      return mask;
    });
    const line = bridgeLines.findIndex((l) => l.types.includes(type));
    return { type, count, coupled, length, speed, direction, line, cars };
  }
  // Approximate bridge crossings per hour, grouped by direction. The simulation
  // uses the LCD's hourly weights rather than a live rail feed.
  const highSpeed = [
    [0, 0, 0, 0, 0, 1, 4, 17, 15, 18, 24, 19, 20, 17, 16, 17, 16, 14, 15, 21, 14, 11, 7, 0],
    [0, 0, 0, 0, 0, 4, 3, 9, 14, 17, 16, 16, 16, 17, 16, 20, 15, 14, 18, 19, 16, 19, 13, 2],
  ];
  const conventional = [
    [0, 0, 0, 0, 1, 0, 0, 1, 1, 2, 2, 1, 0, 2, 2, 0, 3, 2, 3, 2, 4, 0, 1, 0],
    [0, 0, 1, 3, 2, 1, 1, 3, 1, 3, 1, 3, 1, 3, 0, 0, 0, 0, 1, 1, 0, 2, 0, 0],
  ];
  function schedule(type, direction, start) {
    const tr = service(type, direction, start < 5 * 3600 || start >= 22 * 3600);
    tr.start = start;
    tr.end = start + (880 + tr.length + 96) / tr.speed;
    return tr;
  }
  function hourly(type, direction, counts, earliest, latest) {
    counts.forEach((count, hour) => {
      if (!count) return;
      const from = Math.max(hour * 3600, earliest * 60);
      const until = Math.min((hour + 1) * 3600, latest * 60);
      const step = (until - from) / count;
      for (let i = 0; i < count; i++) {
        const start = from + (i + 0.18 + random() * 0.64) * step;
        trains.push(schedule(type, direction, start));
      }
    });
  }
  for (let index = 0; index < 2; index++) {
    const direction = index === 0 ? 1 : -1;
    // Midpoint of Yudao and Pinglan Road first/last departures, by direction.
    const first = index === 0 ? 6 * 3600 + 11 * 60 + 30 : 6 * 3600 + 19 * 60 + 30;
    const last = index === 0 ? 23 * 3600 + 52 * 60 + 30 : 23 * 3600 + 30 * 60 + 30;
    for (let at = first; at < last;) {
      trains.push(schedule("local", direction, at));
      const peak = (at >= 7.5 * 3600 && at < 9.5 * 3600) || (at >= 17 * 3600 && at < 19 * 3600);
      const interval = peak ? 300 : 450;
      if (last - at < interval * 1.5) break;
      at += interval + (random() - 0.5) * 14;
    }
    trains.push(schedule("local", direction, last));
    hourly("express", direction, highSpeed[index], index === 0 ? 342 : 327, index === 0 ? 1352 : 1388);
    hourly("sleeper", direction, conventional[index], 0, 1440);

    // Freight shares the conventional track. Leave headroom around passenger
    // movements rather than rescheduling them to create artificial meetings.
    const passenger = trains.filter((r) => r.direction === direction && r.type === "sleeper");
    for (let at = 120 + random() * 850; at < 86400;) {
      const freight = schedule("freight", direction, at);
      if (freight.end <= 86400 && !passenger.some((r) => at < r.end + 90 && freight.end + 90 > r.start))
        trains.push(freight);
      at += at < 5 * 3600 || at >= 22 * 3600 ? 650 + random() * 720 : 1600 + random() * 1750;
    }
  }
  trains.sort((a, b) => a.start - b.start);
  return trains;
}

export function crossingAt(trips, seconds) {
  let lo = 0,
    hi = trips.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (trips[mid].end < seconds) lo = mid + 1;
    else hi = mid;
  }
  const trip = trips[lo];
  return trip && trip.start <= seconds ? trip : null;
}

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

// Lane zero is the outside lane. Only retain vehicles crossing the
// bridge and the next arrival, so repaint frequency cannot change the traffic.
export function bridgeLane(width, random = Math.random, lane = 0, direction = 1) {
  const distance = width + 96;
  const cars = [];
  let lastTime,
    following = 0;
  function append(previousTime) {
    const leader = cars.at(-1);
    const at = new Date(previousTime * 1000);
    const hour = at.getHours() + at.getMinutes() / 60;
    const night = hour < 5,
      quiet = hour < 7 || hour >= 22;
    const morning = hour >= 7.5 && hour < 9.5,
      evening = hour >= 17 && hour < 19;
    const inbound = (morning && direction < 0) || (evening && direction > 0);
    let gap;
    if (following > 0) {
      following--;
      gap = 1.1 + random() * 1.5;
    } else {
      if (random() < (quiet ? 0.18 : 0.42)) following = 1 + Math.floor(random() * (quiet ? 1 : 3));
      gap = night
        ? 14 + random() ** 1.65 * 84
        : quiet
          ? 5 + random() ** 1.7 * 38
          : morning || evening
            ? 2 + random() ** 1.6 * (inbound ? 9 : 15)
            : 3 + random() ** 1.7 * 21;
      if (!quiet && random() < 0.1) gap += 6 + random() * 10;
    }
    const draw = random();
    const kind =
      lane < 2 && draw < (night ? 0.21 : 0.08)
        ? "truck"
        : lane < 2 && !quiet && draw >= 0.08 && draw < 0.14
          ? "bus"
          : draw < 0.3 && lane < 3
            ? "van"
            : "car";
    const size = { truck: 29, van: 23, bus: 34, car: 19 }[kind];
    let speed = kind === "truck" || kind === "bus" ? 28 + random() * 12 : 31 + lane * 7 + random() * 15;
    if (leader) {
      // Distances vary linearly at fixed speeds. Keep a buffer at entry
      // and when the leader exits, which also protects the entire crossing.
      const spacing = size + 10 + random() * 10;
      gap = Math.max(gap, spacing / leader.speed);
      const remaining = leader.end - (previousTime + gap);
      if (remaining > 0) speed = Math.min(speed, (distance - spacing) / remaining);
    }
    const start = previousTime + gap;
    const paint = vehicleColors[Math.floor(random() * vehicleColors.length)];
    cars.push({ start, end: start + distance / speed, speed, kind, size, paint });
  }
  return function trafficAt(now) {
    // Rebuild off-screen history after a clock adjustment or a long absence.
    const crossing = distance / 28 + 1;
    if (!cars.length || now < lastTime || now - lastTime > crossing) {
      cars.length = 0;
      following = 0;
      append(now - crossing - random() * 7);
    }
    while (cars.at(-1).start <= now) append(cars.at(-1).start);
    while (cars[0].end < now) cars.shift();
    lastTime = now;
    return cars;
  };
}

// Use the same observation as the header. Missing weather keeps the clear sky.
export function bridgeWeather(code) {
  const fog = code === 45 || code === 48;
  const thunder = code >= 95;
  const hail = code === 96 || code === 99;
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
  const rain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || thunder;
  const strength = [51, 56, 77].includes(code)
    ? 0.17
    : [53, 61, 66, 71, 80, 85].includes(code)
      ? 0.34
      : [55, 57, 63, 73, 81, 96].includes(code)
        ? 0.62
        : 1;
  const cloud = fog ? 0.85 : rain || snow || code === 3 ? 1 : code === 2 ? 0.56 : code === 1 ? 0.24 : 0;
  return {
    cloud,
    fog: +fog,
    rain: rain ? strength : 0,
    snow: snow ? strength : 0,
    hail: hail ? strength : 0,
    thunder: +thunder,
  };
}

export function trainPosition(tr, seconds, width) {
  const distance = (seconds - tr.start) * tr.speed;
  return (distance * (width + tr.length + 96)) / (880 + tr.length + 96) - tr.length - 48;
}

export function createTimetable() {
  let day, tracks;
  return (date, draw) => {
    const key = date.toDateString();
    if (day !== key) {
      const runs = bridgeTimetable(date);
      tracks = Array.from({ length: bridgeLines.length * 2 }, () => []);
      for (const r of runs) tracks[r.line * 2 + (r.direction < 0 ? 1 : 0)].push(r);
      tracks.reverse();
      day = key;
    }
    const seconds = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds() + date.getMilliseconds() / 1000;
    for (const track of tracks) {
      const tr = crossingAt(track, seconds);
      if (tr) draw(tr, seconds);
    }
  };
}
