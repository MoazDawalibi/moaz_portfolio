import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createParticleData, markPoint, pathPoint } from '../apps/web/app/scene/geometry.ts';

test('GPU buffers stay finite and bounded at both rendering budgets', () => {
  for (const count of [2000, 6000]) {
    const result = createParticleData(count);
    assert.equal(result.start.length, count * 3);
    assert.equal(result.end.length, count * 3);
    for (const coordinate of [...result.start, ...result.end]) {
      assert.ok(Number.isFinite(coordinate));
      assert.ok(Math.abs(coordinate) < 5, 'inside the renderer bounding sphere');
    }
  }
});
test('connected paths share a common spine', () => {
  for (const lane of [0, 1, 2]) {
    const center = pathPoint(.5, lane);
    assert.ok(Math.abs(center[0]) < 1e-8 && Math.abs(center[1]) < 1e-8);
    assert.equal(center[2], .35);
  }
  assert.equal(markPoint(0)[0], -2.8);
});
test('geometry is stable across page loads', () => {
  assert.deepEqual(createParticleData(2000), createParticleData(2000));
});
