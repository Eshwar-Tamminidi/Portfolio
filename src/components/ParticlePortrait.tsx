import { useEffect, useRef } from 'react';

type Dot = {
  x: number;
  y: number;
  radius: number;
  angle: number;
  depth: number;
  dx: number;
  dy: number;
};

// Sample the cutout once. Only individual circles are painted on the visible canvas.
function sample(image: HTMLImageElement, columns: number) {
  const grid = document.createElement('canvas');
  const rows = Math.round(columns / 0.866);
  grid.width = columns * 2;
  grid.height = rows;
  const ctx = grid.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, grid.width, rows);
  const { data } = ctx.getImageData(0, 0, grid.width, rows);
  // Batch circles by shade to keep each animation frame inexpensive.
  const tones = Array.from({ length: 64 }, (_, i) => {
    const t = i / 63;
    return {
      color: `rgb(${10 + 265 * t ** 1.22} ${39 + 240 * t} ${107 + 174 * Math.sqrt(t)})`,
      dots: [] as Dot[],
    };
  });
  const step = 0.92 / columns;
  for (let row = 0; row < rows; row++) {
    for (let col = row % 2; col < grid.width; col += 2) {
      const offset = 4 * (row * grid.width + col);
      if (data[offset + 3] < 100) continue;
      const brightness =
        (data[offset] * 0.3 + data[offset + 1] * 0.53 + data[offset + 2] * 0.17) / 255;
      const depth = Math.random();
      const tone = Math.min(1, brightness * 1.27 + 0.025 * depth);
      tones[Math.round(tone * 63)].dots.push({
        x: 0.05 + step * (col / 2 + 0.25),
        y: 0.06 + (0.92 * (row + 0.5)) / rows,
        radius: step * (0.3 + 0.17 * Math.sqrt(tone) + 0.05 * depth),
        angle: Math.random() * 2 * Math.PI,
        depth,
        dx: 0,
        dy: 0,
      });
    }
  }
  return tones;
}

export function ParticlePortrait({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const assembled = useRef(false);
  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ctx = context;
    const source = new Image();
    source.src = '/assets/portrait.webp';
    let tones: ReturnType<typeof sample> = [];
    let visible = false,
      frame = 0,
      last = 0,
      start = 0;
    let pointer: { x: number; y: number } | undefined;

    function request() {
      if (visible && tones.length && !frame) frame = requestAnimationFrame(draw);
    }

    function draw(now: number) {
      frame = 0;
      if (!start) start = now;
      const age = (now - start) / 1000;
      if (still || age >= 1.45) assembled.current = true;
      const ease = 1 - Math.exp(-Math.min(50, now - last) / (pointer ? 62 : 105));
      last = now;
      const size = canvas.width;
      ctx.clearRect(0, 0, size, size);
      let moving = false;
      for (const { color, dots } of tones) {
        ctx.beginPath();
        for (const p of dots) {
          let x = p.x,
            y = p.y,
            radius = p.radius;
          if (!assembled.current) {
            const spread =
              Math.min(1, Math.max(0, 1 - (age - 0.35 * p.depth - 0.22 * y) / 0.88)) ** 3;
            const angle = p.angle + spread * 1.8;
            const distance = spread * (0.19 + p.depth * 0.41);
            x += Math.cos(angle) * distance;
            y += Math.sin(angle) * distance;
            radius *= 1 - spread * 0.55;
          }
          let tx = 0,
            ty = 0;
          if (pointer) {
            const vx = x - pointer.x,
              vy = y - pointer.y;
            const d = Math.sqrt(vx * vx + vy * vy);
            if (d < 0.18) {
              const force = (1 - d / 0.18) ** 2 * (0.008 + 0.108 * p.depth ** 2);
              const a = Math.atan2(vy, vx) + 0.35 + 1.3 * Math.sin(p.angle);
              tx = force * Math.cos(a);
              ty = force * Math.sin(a);
            }
          }
          p.dx += (tx - p.dx) * ease;
          p.dy += (ty - p.dy) * ease;
          if (Math.abs(tx - p.dx) + Math.abs(ty - p.dy) > 0.00005) moving = true;
          else {
            p.dx = tx;
            p.dy = ty;
          }
          x = (x + p.dx) * size;
          y = (y + p.dy) * size;
          radius *= size * (1 + Math.min(0.38, (Math.abs(p.dx) + Math.abs(p.dy)) * 7));
          ctx.moveTo(x + radius, y);
          ctx.arc(x, y, radius, 0, Math.PI * 2);
        }
        ctx.fillStyle = color;
        ctx.fill();
      }
      if (!assembled.current || moving) request();
    }

    function move(event: PointerEvent) {
      if (still) return;
      const box = canvas.getBoundingClientRect();
      pointer = {
        x: (event.clientX - box.left) / box.width,
        y: (event.clientY - box.top) / box.height,
      };
      request();
    }
    function reset() {
      pointer = undefined;
      request();
    }
    function lift(event: PointerEvent) {
      if (event.pointerType !== 'mouse') reset();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) request();
      else reset();
    });
    const resize = new ResizeObserver(() => {
      if (!source.naturalWidth) return;
      const width = canvas.clientWidth;
      const compact = width < 340 && matchMedia('(pointer: coarse)').matches;
      const size = Math.round(width * (compact ? 2 : Math.min(2.5, Math.max(2, devicePixelRatio))));
      if (!size || (size === canvas.width && tones.length)) return;
      canvas.width = canvas.height = size;
      tones = sample(source, Math.max(compact ? 104 : 122, Math.min(176, Math.round(width / 3))));
      request();
    });
    source.onload = () => resize.observe(canvas);
    observer.observe(canvas);
    canvas.addEventListener('pointerdown', move);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointerleave', reset);
    canvas.addEventListener('pointercancel', reset);
    return () => {
      source.onload = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      canvas.removeEventListener('pointerdown', move);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', lift);
      canvas.removeEventListener('pointerleave', reset);
      canvas.removeEventListener('pointercancel', reset);
    };
  }, [still]);

  return (
    <canvas
      className="portrait"
      role="img"
      aria-label="Interactive dot portrait of Eshwar Chowdary T"
      ref={ref}
    />
  );
}
