import { camera, clamp } from './route';
import type { Terrain } from './terrain.worker';

// Browsers with GPU rendering disabled project a sparse set of the same
// elevation samples. Paint distant slices first and mirror them in the water.
export function createFallback(
  ctx: CanvasRenderingContext2D,
  terrain: Terrain,
  photo: HTMLImageElement,
) {
  const { vertices, columns, rows, spacing } = terrain;
  function draw(t: number, fast: boolean) {
    const { width: w, height: h } = ctx.canvas;
    const { x, y, z, pitch, yaw, bank } = camera(t);
    const f = h / (2 * (0.57 + 0.2 * clamp(1 - w / h)));
    const horizon = h * 0.5 - f * Math.tan(pitch);
    const tint = 216 - 22 * Math.sin(t * 1.22) + 183 * clamp((t - 2.5) / 4.5);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#020d2c');
    sky.addColorStop(clamp(horizon / h), `hsl(${tint} 77% 68%)`);
    sky.addColorStop(1, '#050f27');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.43;
    ctx.drawImage(
      photo,
      0,
      0,
      photo.naturalWidth,
      photo.naturalHeight * 0.78,
      -w * 0.45 - yaw * 0.46 * w,
      horizon - h,
      2 * w,
      h,
    );
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(w * 0.5, horizon);
    ctx.rotate(bank);
    const cy = Math.cos(yaw);
    const first = Math.max(0, Math.floor(z / spacing));
    const far = Math.min(rows - 1, first + 275);
    const step = fast ? 6 : 3;
    for (let row = far - (far % step); row > first; row -= step) {
      const depth = row * spacing - z;
      const haze = clamp(depth / 100);
      const seaLevel = (f * y) / depth;
      const ridge = new Path2D();
      ridge.moveTo(-w * 2, seaLevel);
      for (let col = 0; col < columns; col += fast ? 4 : 2) {
        const j = (row * columns + col) * 3;
        const dx = vertices[j] - x;
        const sx = f * (dx / depth - Math.tan(yaw)) * cy;
        const syScreen = (f * (y - Math.max(0, vertices[j + 1]))) / depth;
        ridge.lineTo(sx, syScreen);
      }
      ridge.lineTo(w * 2, seaLevel);
      ctx.fillStyle = `hsl(${tint} 45% ${6 + 38 * haze}%)`;
      ctx.fill(ridge);
      if (seaLevel < h) {
        ctx.save();
        ctx.translate(0, seaLevel * 2);
        ctx.scale(1, -1);
        ctx.globalAlpha = 0.45;
        ctx.fill(ridge);
        ctx.restore();
      }
    }
    ctx.restore();
    ctx.globalAlpha = 0.27;
    ctx.drawImage(
      photo,
      0,
      photo.naturalHeight * 0.785,
      photo.naturalWidth,
      photo.naturalHeight * 0.21,
      0,
      horizon,
      w,
      h - horizon,
    );
    ctx.globalAlpha = 1;
  }
  return { draw, dispose: () => ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height) };
}
