// Intro timings in milliseconds.
export const timing = {
  extend: 500,
  sweep: 710,
  release: 1740,
  flight: 360,
  retract: 230,
  converge: 2100,
  moveName: 2300,
  landName: 3210,
  revealLake: 2250,
  revealContent: 2720,
  revealNav: 2960,
  stagger: 80,
  fade: 590,
  settle: 3700,
  finish: 4300,
  compactWidth: 940,
  maxStep: 64,
};

export const portrait = {
  source: '/assets/portrait.webp',
  // The stationary portrait is drawn once, independently of the flight budget.
  detail: { small: 12500, large: 28000 },
  budget: { low: 2600, mobile: 5800, laptop: 9600, desktop: 17500 },
  maxDpr: 2,
  maxPixels: 2400000,
  slowFrame: 24,
  window: 16,
  // RGB stops for shadows, midtones and highlights, shared by both renderers.
  dark: [
    [20, 60, 134],
    [100, 167, 255],
    [242, 252, 255],
  ],
  light: [
    [3, 17, 53],
    [20, 59, 128],
    [178, 213, 255],
  ],
};

export const unit = (x: number) => Math.min(1, Math.max(0, x));
export function smooth(from: number, to: number, time: number) {
  const t = unit((time - from) / (to - from));
  return t * t * (3 - 2 * t);
}
