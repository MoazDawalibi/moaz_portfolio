/** Shared-stem MD swept into a twisted ribbon, then into connected architectural terraces. */
export type Point = readonly [number, number, number];
const segments: ReadonlyArray<readonly [Point, Point]> = [
  [
    [-2.7, -1.6, 0],
    [-2.7, 1.6, 0],
  ],
  [
    [-2.7, 1.6, 0],
    [-1.1, -0.05, 0],
  ],
  [
    [-1.1, -0.05, 0],
    [0.5, 1.6, 0],
  ],
  [
    [0.5, 1.6, 0],
    [0.5, -1.6, 0],
  ],
];
export function markPoint(t: number): Point {
  if (t < 0.62) {
    const scaled = (t / 0.62) * 4,
      segment = segments[Math.min(3, Math.floor(scaled))]!;
    const f = scaled % 1;
    return [
      segment[0][0] + (segment[1][0] - segment[0][0]) * f,
      segment[0][1] + (segment[1][1] - segment[0][1]) * f,
      0,
    ];
  }
  const angle = ((t - 0.62) / 0.38) * Math.PI;
  return [0.5 + Math.sin(angle) * 2.1, Math.cos(angle) * 1.6, 0];
}
export function architecturePoint(t: number): Point {
  const section = Math.min(2, Math.floor(t * 3));
  const local = t === 1 ? 1 : (t * 3) % 1;
  if (local > 0.88 && section < 2) {
    return [2.25, (section - 1) * 1.15 + ((local - 0.88) / 0.12) * 1.15, 0];
  }
  if (local > 0.65) {
    const route: readonly (readonly [number, number])[] = [
      [2.25, 0],
      [0.8, 0],
      [0.8, 0.65],
      [-0.8, 0.65],
      [-0.8, -0.65],
      [1.5, -0.65],
      [1.5, 0],
      [2.25, 0],
    ];
    const scaled = Math.min((local - 0.65) / 0.23, 1) * (route.length - 1);
    const index = Math.min(route.length - 2, Math.floor(scaled));
    const from = route[index]!,
      to = route[index + 1]!,
      blend = scaled - index;
    return [
      from[0] + (to[0] - from[0]) * blend,
      (section - 1) * 1.15,
      from[1] + (to[1] - from[1]) * blend,
    ];
  }
  const a = (local / 0.65) * Math.PI * 2;
  const c = Math.cos(a),
    s = Math.sin(a);
  return [
    Math.sign(c) * Math.pow(Math.abs(c), 0.45) * 2.25,
    (section - 1) * 1.15,
    Math.sign(s) * Math.pow(Math.abs(s), 0.45) * 1.35,
  ];
}
export function surfacePoint(t: number, v: number, target: boolean): Point {
  const center = target ? architecturePoint(t) : markPoint(t);
  const ahead = target
    ? architecturePoint(Math.min(t + 0.0001, 0.99999))
    : markPoint(Math.min(t + 0.0001, 0.99999));
  const dx = ahead[0] - center[0],
    dy = ahead[1] - center[1];
  const length = Math.hypot(dx, dy) || 1;
  const twist = t * Math.PI * 2;
  const angle = v * Math.PI * 2 + twist;
  if (target)
    return [
      center[0] + Math.cos(angle) * 0.075,
      center[1] + Math.sin(angle) * 0.08,
      center[2] + Math.cos(angle) * 0.075,
    ];
  const width = 0.19 + 0.12 * Math.sin(t * Math.PI);
  return [
    center[0] - (dy / length) * Math.cos(angle) * width,
    center[1] + (dx / length) * Math.cos(angle) * width,
    Math.sin(angle) * 0.52 + Math.sin(t * Math.PI * 2) * 0.24,
  ];
}
export function createParticleData(count: number) {
  const start = new Float32Array(count * 3),
    end = new Float32Array(count * 3),
    seeds = new Float32Array(count);
  let state = 42;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    // Evenly cover the entire sculpture in every prefix, including the reduced budget.
    const t = (0.5 + i * 0.6180339887498949) % 1,
      v = random();
    start.set(surfacePoint(t, v, false), i * 3);
    end.set(surfacePoint(t, v, true), i * 3);
    seeds[i] = random();
  }
  return { start, end, seeds };
}
export function createFilamentData(strands = 18, steps = 360) {
  const start: number[] = [],
    end: number[] = [];
  for (let s = 0; s < strands; s++)
    for (let j = 0; j < steps - 1; j++) {
      const t = j / steps,
        next = (j + 1) / steps;
      // Leave seams separate so no triangles or long lines bridge the letter's corners.
      if (Math.floor(t / 0.155) !== Math.floor(next / 0.155) && t < 0.62)
        continue;
      for (const u of [t, next]) {
        start.push(...surfacePoint(u, s / strands, false));
        end.push(...surfacePoint(u, s / strands, true));
      }
    }
  return { start: new Float32Array(start), end: new Float32Array(end) };
}
