/** The same shared-stem geometry as the editable SVG. Coordinates remain LTR in both locales. */
export type Point = readonly [number, number, number];
export const markSegments: ReadonlyArray<readonly [Point, Point]> = [
  [[-2.8, -1.6, 0], [-2.8, 1.6, 0]], [[-2.8, 1.6, 0], [-1.2, 0, 0]],
  [[-1.2, 0, 0], [.4, 1.6, 0]], [[.4, 1.6, 0], [.4, -1.6, 0]],
];
export function markPoint(t: number): Point {
  if (t < .62) {
    const scaled = t / .62 * markSegments.length;
    const segment = markSegments[Math.min(Math.floor(scaled), markSegments.length - 1)]!;
    const blend = scaled % 1;
    return [segment[0][0] + (segment[1][0] - segment[0][0]) * blend, segment[0][1] + (segment[1][1] - segment[0][1]) * blend, 0];
  }
  const angle = (t - .62) / .38 * Math.PI;
  return [.4 + Math.sin(angle) * 2, Math.cos(angle) * 1.6, 0];
}
export function pathPoint(t: number, lane: number): Point {
  // Three parallel buses meet a common spine: interface → application → data.
  const x = -3 + t * 6;
  const spread = Math.min(1, Math.abs(x) / 1.1);
  return [x, (lane - 1) * 1.2 * spread, Math.sin(t * Math.PI) * .35];
}
export function createParticleData(count: number) {
  const start = new Float32Array(count * 3);
  const end = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  let state = 42;
  const random = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
  for (let i = 0; i < count; i++) {
    const t = (i % 500) / 500;
    const a = markPoint(t);
    const b = pathPoint(random(), i % 3);
    const angle = random() * Math.PI * 2;
    const radius = .10 + random() * .08;
    const depth = Math.floor(i / 500) / Math.max(1, count / 500 - 1) - .5;
    start.set([a[0] + Math.cos(angle) * radius, a[1] + Math.sin(angle) * radius, depth * 1.25], i * 3);
    end.set([b[0], b[1] + (random() - .5) * .045, b[2] + (random() - .5) * .14], i * 3);
    seeds[i] = random();
  }
  return { start, end, seeds };
}
