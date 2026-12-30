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
