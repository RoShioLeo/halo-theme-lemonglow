// Low-order lunar ephemeris (Meeus, Astronomical Algorithms, ch. 47–48).
// Approximate the visible arc at the timezone meridian and the equator.
// No coordinates, location services or external requests are needed.
function moonAt(date) {
  const { sin, cos, atan2, asin, PI } = Math;
  const rad = PI / 180;
  const d = date.getTime() / 86400000 - 10957.5;
  const L = (218.31645 + 13.17639648 * d) * rad;
  const D = (297.85019 + 12.19074912 * d) * rad;
  const M = (357.52911 + 0.98560028 * d) * rad;
  const m = (134.9634 + 13.06499295 * d) * rad;
  const F = (93.2721 + 13.22935024 * d) * rad;
  const sunLon = L - D + rad * (1.9146 * sin(M) + 0.02 * sin(2 * M));
  const lon =
    L +
    rad *
      (6.289 * sin(m) +
        1.274 * sin(2 * D - m) +
        0.658 * sin(2 * D) +
        0.214 * sin(2 * m) -
        0.185 * sin(M) -
        0.114 * sin(2 * F) +
        0.059 * sin(2 * D - 2 * m) +
        0.057 * sin(2 * D - M - m) +
        0.053 * sin(2 * D + m) +
        0.046 * sin(2 * D - M));
  const lat =
    rad *
    (5.128 * sin(F) +
      0.281 * sin(m + F) +
      0.278 * sin(m - F) +
      0.173 * sin(2 * D - F) +
      0.055 * sin(2 * D + F - m) +
      0.046 * sin(2 * D - F - m));
  const axis = (23.4393 - 3.56e-7 * d) * rad;
  const ra = atan2(sin(lon) * cos(axis) - Math.tan(lat) * sin(axis), cos(lon));
  const dec = asin(sin(lat) * cos(axis) + cos(lat) * sin(axis) * sin(lon));
  const sunRA = atan2(sin(sunLon) * cos(axis), cos(sunLon));
  const sunDec = asin(sin(axis) * sin(sunLon));
  const dot = cos(lat) * cos(lon - sunLon);
  const distance = 385001 - 20905 * cos(m) - 3699 * cos(2 * D - m) - 2956 * cos(2 * D);
  const ratio = distance / 149597870;
  const fraction = 0.5 + (0.5 * (ratio - dot)) / Math.sqrt(1 + ratio * ratio - 2 * ratio * dot);
  const latitude = 0;
  const longitude = -date.getTimezoneOffset() / 4;
  const hour = (280.46062 + 360.98564737 * d + longitude) * rad - ra;
  const altitude = asin(sin(latitude) * sin(dec) + cos(latitude) * cos(dec) * cos(hour));
  const elevation = altitude / rad - 0.95 * cos(altitude);
  const brightLimb = atan2(sin(sunRA - ra), Math.tan(sunDec) * cos(dec) - sin(dec) * cos(sunRA - ra));
  const vertical = atan2(sin(hour), Math.tan(latitude) * cos(dec) - sin(dec) * cos(hour));
  return { fraction, elevation, hour, declination: dec, tilt: vertical - brightLimb - PI / 2 };
}
// Use the display clock for occupancy and the sky for the light level.
// Keep the late-night occupancy through dawn. Rearm the next evening's
// windows in the afternoon, without a second switch-on before sunrise.
function cityLighting(date) {
  const h = ((date.getHours() + 8) % 24) - 8 + date.getMinutes() / 60 + date.getSeconds() / 3600;
  function ramp(from, to) {
    const u = Math.max(0, Math.min(1, (h - from) / (to - from)));
    return u * u * (3 - 2 * u);
  }
  const reset = ramp(12, 16);
  return {
    offices: 1 - 0.9 * (ramp(-4, 0.75) - reset),
    homes: 1 - 0.8 * (ramp(-2.5, 1.5) - reset),
    crown: 1 - 0.8 * (ramp(-2, 0) - reset),
  };
}

export function lightAt(date, width) {
  const time = date.getHours() + date.getMinutes() / 60;
  const smooth = (a, b) => {
    const u = Math.max(0, Math.min(1, (time - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const day = smooth(5.9, 8.3) * (1 - smooth(16, 18.3));
  const dark = 1 - smooth(4.55, 6.12) + smooth(18.15, 19.85);
  const twilight = 1 - day - dark;
  function tone(night, dusk, noon) {
    const channels = [16, 8, 0].map((shift) =>
      Math.round(((night >> shift) & 255) * dark + ((dusk >> shift) & 255) * twilight + ((noon >> shift) & 255) * day),
    );
    return "rgb(" + channels.join(",") + ")";
  }
  const progress = Math.min(1, Math.max(0, (time - 5.45) / 13.1));
  const moon = moonAt(date);
  const lunar = dark > 0.5;
  // Keep the moon on one normalized track when a device rotates.
  // Its reflection is anchored to the same x coordinate as the disk.
  const compact = lunar || width < 590;
  const delta = lunar ? Math.sin(moon.hour) : -Math.cos(Math.PI * progress);
  const x = 0.5 + (compact ? 0.455 : 0.405) * delta;
  const y = compact ? 0.16 + 0.425 * delta ** 24 : 0.139 + 0.446 * delta ** 6;
  const visible = lunar
    ? Math.min(1, Math.max(0, moon.elevation / 7)) * dark * Math.sqrt(moon.fraction)
    : smooth(5.3, 5.98) * (1 - smooth(18.05, 18.75));
  return {
    tone,
    day,
    dark,
    twilight,
    lights: 1 - smooth(5.6, 7.4) + smooth(16.65, 18.45),
    city: cityLighting(date),
    x,
    y,
    moon,
    lunar,
    visible,
  };
}
