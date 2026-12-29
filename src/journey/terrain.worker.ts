import { channel, smooth, width } from './route';

// Generate ridged, eroded terrain once, away from the UI thread. Grid strips
// follow the river so the near cliffs have the most geometric detail.
let seed = 7231;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}

const noise = new Uint8Array(256 * 256);
for (let i = 0; i < noise.length; i++) noise[i] = random() * 256;
function sample(x: number, z: number) {
  return noise[(x & 255) + ((z & 255) << 8)] / 255;
}
function value(x: number, z: number) {
  const a = Math.floor(x),
    b = Math.floor(z);
  const u = smooth(0, 1, x - a),
    v = smooth(0, 1, z - b);
  return (
    (1 - v) * (sample(a, b) * (1 - u) + sample(a + 1, b) * u) +
    v * (sample(a, b + 1) * (1 - u) + sample(a + 1, b + 1) * u)
  );
}
function height(x: number, z: number) {
  const offset = Math.abs(x - channel(z));
  const shore = offset - width(z);
  const warp = value(x * 0.059, z * 0.059) * 7 + value(x * 0.21, z * 0.21) * 2.1 - 4.7;
  const distance = shore + warp * smooth(0, 5, offset);
  const gorge = smooth(46, 92, z) * (1 - smooth(115, 155, z));
  const peaks = smooth(134, 200, z) * (1 - smooth(292, 352, z));
  const coast = 1 - smooth(341, 425, z);
  const inland = smooth(20, 85, z);
  const shelf = smooth(-2, 17 - 10 * gorge, distance);
  const ridge = smooth(1, 33, distance);
  const base =
    shelf * (2 + 3 * gorge) + ridge * (3 + 4 * inland + 15 * peaks) + smooth(22, 76, distance) * 7;
  let u = x * 0.041 + warp * 0.016,
    v = z * 0.038;
  let f = 0,
    amp = 0.57;
  for (let j = 0; j < 6; j++) {
    const r = 1 - Math.abs(2 * value(u, v) - 1);
    f += amp * r * r;
    amp *= 0.51;
    const next = u * 1.75 + v * 1.14;
    v = 1.75 * v - 1.14 * u;
    u = next;
  }
  const mass =
    (0.14 + 0.58 * value(x * 0.065, z * 0.047) + f * 1.04) * (0.47 + value(x * 0.024, z * 0.041));
  const roughness =
    (0.52 * value(x * 0.92, z * 0.75) + 0.48 * value(x * 0.42, z * 0.36) - 0.41) *
    smooth(-1, 2, distance);
  return Math.max(-1.5, Math.min(distance * 0.76, 0)) - 0.45 + coast * (base * mass + roughness);
}

// Cover the same route with fewer samples on phones. Keep both dimensions
// aligned to whole cells for the two-step mesh used while scrolling.
const compact = self.name === 'compact';
const columns = compact ? 193 : 289,
  rows = compact ? 913 : 1371,
  spacing = 548 / (rows - 1);
const vertices = new Float32Array(columns * rows * 3);
// Both index sets reference the very same height samples. Keep them in one
// buffer so changing scroll speed never uploads or rebuilds a mesh.
const fullCapacity = (rows - 1) * (columns - 1) * 6;
const triangles = new Uint32Array(fullCapacity + fullCapacity / 4);
function cell(at: number, k: number, step: number) {
  const next = k + step * columns;
  if (
    vertices[3 * k + 1] < 0 &&
    vertices[3 * (k + step) + 1] < 0 &&
    vertices[3 * next + 1] < 0 &&
    vertices[3 * (next + step) + 1] < 0
  )
    return at;
  triangles[at++] = k;
  triangles[at++] = next;
  triangles[at++] = k + step;
  triangles[at++] = k + step;
  triangles[at++] = next;
  triangles[at++] = next + step;
  return at;
}
// Group both the ground and the trees into contiguous patches for camera culling.
const span = 16;
const across = (columns - 1) / span;
const trees = Array.from({ length: Math.ceil((rows - 1) / span) * across }, () => [] as number[]);
for (let row = 0; row < rows; row++) {
  const z = row * spacing;
  for (let col = 0; col < columns; col++) {
    const k = col + row * columns;
    const a = (col - (columns - 1) / 2) / ((columns - 1) / 2);
    const x = channel(z) + 38 * a + 95 * a * a * a;
    const y = height(x, z);
    vertices[k * 3] = x;
    vertices[k * 3 + 1] = y;
    vertices[k * 3 + 2] = z;
    if (
      y > 0.14 &&
      y < 7 &&
      random() < 0.43 &&
      value(x * 0.24, z * 0.23) > 0.35 &&
      (z < 88 || z > 260)
    ) {
      const tile =
        Math.floor(Math.min(row, rows - 2) / span) * across +
        Math.floor(Math.min(col, columns - 2) / span);
      const h = 0.35 + random() * 0.9;
      for (let tier = 0; tier < 5; tier++) {
        const w = h * (0.205 - tier * 0.029) * (0.8 + random() * 0.38);
        const low = y + h * (tier * 0.156 - 0.065);
        trees[tile].push(x - w, low, z, x + w, low, z, x, low + h * 0.36, z);
      }
    }
  }
}
const pines = new Float32Array(trees.reduce((n, t) => n + t.length, 0));
// During a flick the five tiers of each pine share one silhouette triangle.
const treeIndices = new Uint32Array(pines.length / 15);
for (let i = 0; i < treeIndices.length; i += 3) {
  const base = i * 5;
  treeIndices[i] = base;
  treeIndices[i + 1] = base + 1;
  treeIndices[i + 2] = base + 14;
}
let n = 0,
  coarse = fullCapacity,
  pine = 0;
const patches = [];
for (let row = 0; row < rows - 1; row += span) {
  const end = Math.min(rows - 1, row + span);
  for (let col = 0; col < columns - 1; col += span) {
    const forest = trees[(row / span) * across + col / span];
    const first = n,
      coarseFirst = coarse;
    let left = Infinity,
      right = -Infinity,
      top = 0;
    for (let r = row; r <= end; r++) {
      // Each row runs monotonically from the left bank to the right.
      const base = r * columns + col;
      left = Math.min(left, vertices[3 * base]);
      right = Math.max(right, vertices[3 * (base + span)]);
      for (let k = base; k <= base + span; k++) {
        top = Math.max(top, vertices[3 * k + 1]);
        if (r === end || k === base + span) continue;
        n = cell(n, k, 1);
        if (r % 2 === 0 && (k - base) % 2 === 0) coarse = cell(coarse, k, 2);
      }
    }
    pines.set(forest, pine);
    // Include tree crowns and the widest branches in the patch bounds.
    patches.push({
      left: left - 0.4,
      right: right + 0.4,
      top: top + 1.5,
      near: row * spacing,
      far: end * spacing,
      first,
      end: n,
      coarseFirst,
      coarseEnd: coarse,
      firstPine: pine / 3,
      endPine: (pine + forest.length) / 3,
    });
    pine += forest.length;
  }
}
const data = {
  vertices,
  triangles: triangles.subarray(0, coarse),
  treeIndices,
  pines,
  patches,
  columns,
  rows,
  spacing,
  noise,
};
self.postMessage(data, {
  transfer: [vertices.buffer, triangles.buffer, pines.buffer, treeIndices.buffer, noise.buffer],
});
export type Terrain = typeof data;
