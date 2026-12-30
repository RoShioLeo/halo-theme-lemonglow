import { bridgeTimetable, createTimetable, trainPosition } from "../src/assets/river/timetable.js";
import { sceneryWeather, weatherLight } from "../src/assets/river/weather.js";
import { celebrationAt, ribbonStrength } from "../src/assets/river/calendar.js";
import test from "node:test";
import assert from "node:assert/strict";
import { lightAt } from "../src/assets/river/light.js";

function sky(h, m = 0, w = 880) {
  return lightAt(new Date(2026, 6, 10, h, m), w);
}

test("the sky and building lights use the visitor’s local clock", () => {
  assert.equal(sky(12).day, 1);
  assert.equal(sky(12).lights, 0);
  assert.equal(sky(18).twilight > 0.9, true);
  assert.equal(sky(23).dark, 1);
  assert.equal(sky(23).lights, 1);
  assert.ok(sky(3).city.offices < sky(20).city.offices);
  assert.ok(sky(3).city.homes < sky(20).city.homes);
});

test("the sun travels across the open sky and stays clear of the title", () => {
  for (const width of [390, 880]) {
    let last = 0;
    for (let minute = 360; minute <= 18 * 60; minute += 5) {
      const { x, y, day, dark, twilight } = sky(0, minute, width);
      assert.ok(x > last && x < 1);
      assert.ok(y < 0.26 || Math.abs(x - 0.5) > (width === 390 ? 0.42 : 0.25));
      assert.ok(Math.abs(day + dark + twilight - 1) < 1e-10);
      last = x;
    }
  }
});

test("the lunar trajectory and phase are invariant across orientation changes", () => {
  for (let d = 1; d <= 30; d++) {
    const date = new Date(2026, 11, d, 22, 5);
    const portrait = lightAt(date, 390);
    assert.ok(portrait.lunar);
    for (const w of [589, 590, 880, 1380]) {
      const wide = lightAt(date, w);
      assert.deepEqual(
        [wide.x, wide.y, wide.moon, wide.visible],
        [portrait.x, portrait.y, portrait.moon, portrait.visible],
      );
    }
  }
});

function scene(month, day, hour = 21, minute = 0, year = 2027, reduced = false) {
  const date = new Date(year, month - 1, day, hour, minute);
  return celebrationAt(date, lightAt(date, 880).dark, reduced);
}

test("the New Year bridge and bursts switch at local midnight and 00:20", () => {
  assert.deepEqual(scene(12, 31, 23, 59, 2026), { ornament: "gold", interval: 10 });
  assert.equal(scene(1, 1, 0, 0).interval, 6);
  assert.equal(scene(1, 1, 0, 19).interval, 6);
  assert.equal(scene(1, 1, 0, 20).interval, 0);
  assert.equal(scene(1, 1, 12).interval, 0);
  assert.equal(scene(1, 1).interval, 10);
  assert.equal(scene(1, 2), null);
});

test("red lanterns last from lunar New Year's Eve through the Lantern Festival", () => {
  assert.equal(scene(2, 4), null);
  for (let d = 5; d <= 20; d++) assert.deepEqual(scene(2, d), { ornament: "red", interval: 10 });
  assert.equal(scene(2, 6, 0, 19).interval, 6);
  assert.equal(scene(2, 7, 0, 5).interval, 0);
  assert.equal(scene(2, 21), null);
  assert.equal(scene(1, 28, 23, 59, 2025).ornament, "red");
  assert.equal(scene(2, 12, 20, 0, 2025).ornament, "red");
});

test("other decorations match the LCD and respect quiet days and reduced motion", () => {
  assert.deepEqual(scene(10, 1), { ornament: "flag", interval: 29 });
  assert.deepEqual(scene(9, 15), { ornament: "amber", interval: 0 });
  assert.deepEqual(scene(9, 25, 21, 0, 2026), { ornament: "amber", interval: 0 });
  for (const d of [24, 25]) assert.deepEqual(scene(12, d), { ornament: "pine", interval: 0 });
  assert.equal(scene(9, 30), null);
  assert.equal(scene(12, 13), null);
  assert.deepEqual(scene(12, 31, 21, 0, 2026, true), { ornament: "gold", interval: 0 });
});

test("the New Year light strip fades independently of the city's windows", () => {
  const times = [0, 120, 150, 165, 180, 240, 1260];
  assert.deepEqual(
    times.map((m) => ribbonStrength(new Date(2027, 0, 1, 0, m))),
    [1, 1, 1, 0.5, 0, 0, 1],
  );
  assert.ok(sky(2).city.crown < 0.3);
});

test("match the LCD's train counts, overnight service and directional limits", () => {
  const runs = bridgeTimetable(new Date(2026, 11, 31));
  assert.equal(runs.filter((r) => r.type === "express").length, 530);
  assert.equal(runs.filter((r) => r.type === "sleeper").length, 54);
  assert.ok(runs.filter((r) => r.start < 5 * 3600).every((r) => r.type === "freight" || r.type === "sleeper"));
  for (const direction of [1, -1]) {
    const local = runs.filter((r) => r.type === "local" && r.direction === direction);
    assert.equal(local[0].start, direction === 1 ? 22290 : 22770);
    assert.equal(local.at(-1).start, direction === 1 ? 85950 : 84630);
  }
});

test("an empty bridge stays empty on load, and tab resume follows the current crossing", () => {
  const select = createTimetable();
  const active = (date) => {
    const result = [];
    select(date, (train, seconds) => result.push({ train, seconds }));
    return result;
  };
  assert.deepEqual(active(new Date(2026, 11, 31, 0)), []);
  const d = new Date(2026, 11, 31, 6, 11, 43, 125);
  const { train, seconds } = active(d).find(({ train }) => train.start === 22290);
  assert.equal(train.type, "local");
  assert.equal(seconds, 22303.125);
  assert.ok(Math.abs(trainPosition(train, seconds, 880) - (13.125 * train.speed - train.length - 48)) < 1e-8);
  for (const width of [445, 880, 1250]) {
    assert.equal(trainPosition(train, train.start, width), -train.length - 48);
    assert.ok(Math.abs(trainPosition(train, train.end, width) - (width + 48)) < 1e-8);
  }
  assert.deepEqual(active(new Date(2027, 0, 1, 0)), []);
  assert.equal(active(d).find(({ train }) => train.start === 22290).train.speed, train.speed);
});

test("local daylight and moon position survive weather changes", () => {
  const base = sky(21);
  const storm = weatherLight(base, sceneryWeather(95));
  assert.equal(storm.dark, base.dark);
  assert.equal(storm.x, base.x);
  assert.equal(storm.visible, 0);
  assert.ok(storm.weather.rain > 0 && storm.weather.thunder);
  assert.ok(sceneryWeather(75).snow > sceneryWeather(71).snow);
  assert.equal(sceneryWeather(45).fog, 1);
  assert.equal(sceneryWeather(0).cloud, 0);
});
