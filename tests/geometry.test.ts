import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createParticleData,
  createFilamentData,
  markPoint,
  architecturePoint,
} from "../apps/web/app/scene/geometry.ts";

test("GPU buffers stay finite and bounded at both rendering budgets", () => {
  for (const count of [2000, 6000]) {
    const result = createParticleData(count);
    assert.equal(result.start.length, count * 3);
    assert.equal(result.end.length, count * 3);
    for (const coordinate of [...result.start, ...result.end]) {
      assert.ok(Number.isFinite(coordinate));
      assert.ok(
        Math.abs(coordinate) < 5,
        "inside the renderer bounding sphere",
      );
    }
  }
});
test("architectural terraces connect continuously through one spine", () => {
  for (const layer of [0, 1]) {
    const boundary = (layer + 1) / 3;
    const before = architecturePoint(boundary - 1e-8);
    const after = architecturePoint(boundary);
    assert.ok(Math.hypot(...before.map((n, i) => n - after[i]!)) < 1e-4);
    assert.equal(after[0], 2.25);
    assert.equal(after[2], 0);
  }
  assert.equal(markPoint(0)[0], -2.7);
  assert.deepEqual(architecturePoint(1), [2.25, 1.15, 0]);
});
test("filaments morph in place with matching finite segment buffers", () => {
  for (const [strands, steps] of [
    [10, 200],
    [18, 360],
  ]) {
    const { start, end } = createFilamentData(strands, steps);
    assert.equal(start.length, end.length);
    assert.equal(start.length % 6, 0);
    for (const coordinate of [...start, ...end])
      assert.ok(Number.isFinite(coordinate) && Math.abs(coordinate) < 5);
  }
});
test("geometry is stable across page loads", () => {
  assert.deepEqual(createParticleData(2000), createParticleData(2000));
});
test("adaptive draw ranges retain both halves of the identity", () => {
  for (const count of [2000, 6000]) {
    const prefix = createParticleData(count).start.slice(
      0,
      Math.floor(count * 0.55) * 3,
    );
    const x = [...prefix].filter((_, i) => i % 3 === 0);
    assert.ok(Math.min(...x) < -2.5);
    assert.ok(Math.max(...x) > 2.4);
  }
});
