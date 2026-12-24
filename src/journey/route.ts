// World units run along the fjord, with sea level at y = 0.
export const stops = [
  'home',
  'about',
  'skills',
  'projects',
  'experience',
  'education',
  'certifications',
  'contact',
];
export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const smooth = (lo: number, hi: number, x: number) => {
  const a = clamp((x - lo) / (hi - lo));
  return a * a * (3 - 2 * a);
};

export const channel = (z: number) => 11 * Math.sin(0.049 * z) - 5 * Math.sin(0.087 * z + 0.6);
export const width = (z: number) =>
  7.4 + 2.5 * Math.sin(z * 0.067) + 18 * (1 - smooth(30, 100, z)) + 26 * smooth(328, 397, z);

// Each row is a point on the same flight path. The section numbers are
// fractional so longer sections can pass through more than one viewpoint.
// section, distance, altitude, downward pitch, bearing, bank
const path = [
  [0, 0, 2, -0.3, 0, 0],
  [0.55, 31, 1.6, 0.045, -0.05, 0.025],
  [1, 54, 3.8, 0.085, -0.31, 0.015],
  [1.5, 79, 2.1, -0.04, -0.49, -0.04],
  [2, 102, 4.7, -0.225, 0.38, -0.012],
  [2.5, 130, 9, -0.04, 0.4, 0.04],
  [3, 158, 17, 0.29, -0.43, 0.035],
  [3.38, 194, 18, 0.11, -0.61, -0.045],
  [3.8, 229, 40, 0.37, 0.35, -0.028],
  [4, 245, 43, 0.36, 0.42, 0],
  [4.5, 270, 26, 0.51, 0.17, 0.05],
  [5, 295, 9, 0.17, -0.43, 0.008],
  [5.5, 319, 4.3, 0.045, -0.33, -0.025],
  [6, 341, 2.2, -0.12, 0.19, -0.012],
  [6.6, 370, 5, 0.12, 0.39, 0.025],
  [7, 393, 2.4, -0.085, 0.04, 0],
  [7.5, 413, 1.7, 0.04, -0.12, 0],
];

export function camera(t: number) {
  let i = 0;
  while (i < path.length - 2 && path[i + 1][0] < t) i++;
  const a = path[Math.max(0, i - 1)],
    b = path[i],
    c = path[i + 1],
    d = path[Math.min(path.length - 1, i + 2)];
  const span = c[0] - b[0];
  const s = clamp((t - b[0]) / span);
  const interpolate = (axis: number) => {
    const m = ((c[axis] - a[axis]) * span) / (c[0] - a[0]);
    const n = ((d[axis] - b[axis]) * span) / (d[0] - b[0]);
    return b[axis] + s * ((1 - s) * (1 - s) * m + s * ((3 - 2 * s) * (c[axis] - b[axis]) + (s - 1) * n));
  };
  const z = interpolate(1);
  return {
    x: channel(z),
    y: interpolate(2),
    z,
    pitch: interpolate(3),
    yaw: interpolate(4),
    bank: interpolate(5),
  };
}
