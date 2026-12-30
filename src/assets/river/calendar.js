// The two lunar month starts needed for FlipCalendar's river scene, in
// MMDD format, extracted from its Hong Kong Observatory conversion table.
// https://www.hko.gov.hk/en/gts/time/conversion.htm
const lunarStarts = {
  2024: [210, 903],
  2025: [129, 922],
  2026: [217, 911],
  2027: [206, 901],
  2028: [126, 919],
  2029: [213, 908],
  2030: [203, 829],
  2031: [123, 917],
  2032: [211, 905],
  2033: [131, 825],
  2034: [219, 913],
  2035: [208, 902],
  2036: [128, 920],
  2037: [215, 910],
  2038: [204, 830],
  2039: [124, 918],
  2040: [212, 906],
};
const solemn = new Set([512, 707, 918, 930, 1213]);

function lunarFestival(date) {
  const year = date.getFullYear(),
    month = date.getMonth(),
    day = date.getDate();
  const starts = lunarStarts[year];
  if (starts) {
    // Compare calendar days, so changing UTC offsets cannot shorten the season.
    const daysFrom = (md) =>
      (Date.UTC(year, month, day) - Date.UTC(year, Math.floor(md / 100) - 1, md % 100)) / 86400000;
    const spring = daysFrom(starts[0]);
    if (spring >= -1 && spring <= 14) return spring === 0 ? "newYear" : "spring";
    if (daysFrom(starts[1]) === 14) return "autumn";
    return null;
  }
  try {
    const fmt = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", { month: "long", day: "numeric" });
    if (fmt.resolvedOptions().calendar !== "chinese") return null;
    const fields = (d) => Object.fromEntries(fmt.formatToParts(d).map((p) => [p.type, p.value]));
    const today = fields(date);
    if (today.month === "正月" && Number(today.day) <= 15) return Number(today.day) === 1 ? "newYear" : "spring";
    if (today.month === "八月" && Number(today.day) === 15) return "autumn";
    const next = fields(new Date(year, month, day + 1, 12));
    if (next.month === "正月" && Number(next.day) === 1) return "spring";
  } catch {
    /* Solar celebrations also work without lunar calendar data. */
  }
  return null;
}

export function ribbonStrength(date) {
  const hour = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  if (hour >= 12) return 1;
  const t = Math.max(0, Math.min(1, (hour - 2.5) * 2));
  return 1 - t * t * (3 - 2 * t);
}

export function celebrationAt(date, dark, reduced = false) {
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  if (solemn.has(md)) return null;
  const lunar = lunarFestival(date);
  let ornament;
  if (lunar === "spring" || lunar === "newYear") ornament = "red";
  else if (lunar === "autumn") ornament = "amber";
  else if (md === 1231 || md === 101) ornament = "gold";
  else if (md === 1001) ornament = "flag";
  else if (md === 1224 || md === 1225) ornament = "pine";
  else return null;

  const midnight = (md === 101 || lunar === "newYear") && date.getHours() === 0 && date.getMinutes() < 20;
  const night = !reduced && dark >= 0.12 && (midnight || date.getHours() >= 16);
  let interval = 0;
  if (night) {
    if (midnight) interval = 6;
    else if (ornament === "flag") interval = 29;
    else if (ornament === "gold" || ornament === "red") interval = 10;
  }
  return { ornament, interval };
}
