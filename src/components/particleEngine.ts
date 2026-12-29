import { portrait, smooth, unit } from './animationConfig';
import { stride } from './pointRenderer';

export function particleBudget() {
  const compact = matchMedia('(max-width: 740px), (pointer: coarse)').matches;
  const low = navigator.hardwareConcurrency <= 4;
  const { budget } = portrait;
  if (compact) return low ? budget.low : budget.mobile;
  return low || innerWidth < 1150 ? budget.laptop : budget.desktop;
}

export function sample(image: HTMLImageElement, budget: number) {
  // A hexagonal lattice tightens around the eyes, hair and jaw. Keep the
  // image in unit coordinates so viewport changes never require a readback.
  const columns = Math.round(Math.sqrt(budget / 0.61));
  const size = columns * 2;
  const grid = document.createElement('canvas');
  grid.width = grid.height = size;
  const ctx = grid.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Cannot sample portrait');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  grid.width = grid.height = 0;

  const array = () => new Float32Array(Math.ceil(budget * 1.3));
  const x = array(),
    y = array(),
    radius = array(),
    tone = array(),
    alpha = array();
  const fromX = array(),
    fromY = array(),
    curl = array(),
    depth = array(),
    delay = array();
  let seed = 179;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  let count = 0;
  for (let v = 0, row = 0; v < 1; row++) {
    const density = 1.36 - 0.61 * smooth(0.42, 0.58, v);
    const pitch = 1 / (density * columns);
    for (let u = (pitch * (row % 2)) / 2; u < 1; u += pitch) {
      const k = (Math.floor(v * size) * size + Math.floor(u * size)) * 4;
      const opacity = pixels[k + 3] / 255;
      if (opacity < 0.16) continue;
      const brightness = (pixels[k] * 0.28 + pixels[k + 1] * 0.54 + pixels[k + 2] * 0.18) / 255;
      const rim = Math.max(0, pixels[k + 2] - pixels[k]) / 255;
      const i = count++;
      depth[i] = random();
      x[i] = u + pitch * (random() - 0.5) * 0.16;
      y[i] = v + pitch * (random() - 0.5) * 0.16;
      tone[i] = unit(0.07 + brightness * 1.25 + rim * 0.38 + random() * 0.05);
      radius[i] = pitch * (0.38 + 0.21 * Math.sqrt(tone[i]) + depth[i] * 0.045);
      alpha[i] = opacity * (0.76 + 0.24 * tone[i]) * (1 - smooth(0.63, 0.98, v));
      // Allocate sources around every edge, corner, the pivot and open space.
      const origin = i % 12;
      fromX[i] = random();
      fromY[i] = random();
      if (origin < 4) {
        fromX[i] = (origin & 1 ? 1 : 0) + (random() - 0.5) * 0.18;
        fromY[i] = (origin & 2 ? 1 : 0) + (random() - 0.5) * 0.18;
      } else if (origin < 6) fromX[i] = origin - 4;
      else if (origin < 8) fromY[i] = origin - 6;
      else if (origin === 8) fromX[i] = fromY[i] = 0.5;
      curl[i] = (random() - 0.33) * 0.93;
      delay[i] = 0.24 * random() + v * 0.1;
    }
    v += pitch * 0.866;
  }
  if (!count) throw new Error('Empty portrait');
  const order = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    const j = Math.floor(random() * (i + 1));
    order[i] = order[j];
    order[j] = i;
  }
  const first = order[0];
  delay[first] = 0;
  fromX[first] = fromY[first] = 0.5;
  const points = new Float32Array(count * stride);

  function project(
    progress: number,
    left: number,
    top: number,
    side: number,
    width: number,
    height: number,
    limit: number,
    light: boolean,
  ) {
    const scale = Math.sqrt(count / limit);
    for (let j = 0, k = 0; j < limit; j++, k += stride) {
      const i = order[j];
      let tx = left + x[i] * side,
        ty = top + y[i] * side;
      let r = radius[i] * side * scale,
        color = tone[i],
        opacity = alpha[i];
      if (light) {
        // On a pale background the shadows need the largest dots.
        r *= 1.4 - 0.48 * color;
        opacity = unit(opacity * 1.18);
      }
      if (progress < 1) {
        const u = unit((progress - delay[i]) / (0.51 + 0.15 * depth[i]));
        const flight = smooth(0, 0.9, u);
        const arc = 4 * flight * (1 - flight);
        const drift = 1 - flight - 0.004 * smooth(0.75, 0.9, u) * (1 - smooth(0.9, 1, u));
        const a = fromX[i] * width - tx,
          b = fromY[i] * height - ty;
        const bend = arc * curl[i] * (0.26 + 0.22 * depth[i]);
        tx += a * drift + b * bend;
        ty += b * drift - a * bend - arc * side * 0.085;
        const flying = 1 - smooth(0.35, 0.94, u);
        r += ((j ? 0.48 + depth[i] * 0.88 : 5) - r) * flying;
        color += ((j ? 0.5 + depth[i] * 0.5 : 1) - color) * flying;
        opacity += ((j ? smooth(0, 0.17, u) * (0.17 + depth[i] * 0.45) : 1) - opacity) * flying;
      }
      points[k] = tx;
      points[k + 1] = ty;
      points[k + 2] = r;
      points[k + 3] = color;
      points[k + 4] = opacity;
    }
  }
  return { count, points, project };
}
