import { useEffect, useRef } from 'react';
import { camera, clamp, smooth, stops } from './route';
import type { Terrain } from './terrain.worker';

export function Journey({ still }: { still: boolean }) {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = scene.current!;
    const photo = root.querySelector('img')!;
    const canvas = root.querySelector('canvas')!;
    const sections = stops.map((id) => document.getElementById(id)!);
    let frames: number[] = [],
      frame = 0,
      last = -1,
      disposed = false;
    let renderer: { draw: (at: number, fast: boolean) => void; dispose: () => void } | undefined;
    let worker: Worker | undefined;
    let terrain: Terrain | undefined;
    const gl = still
      ? null
      : canvas.getContext('webgl2', {
          alpha: false,
          antialias: false,
          powerPreference: 'low-power',
        });

    const mobile = matchMedia('(pointer: coarse), (max-width: 740px)');
    let width = innerWidth,
      height = innerHeight;
    let moving = false,
      fast = false,
      previousY = scrollY,
      previousTime = 0,
      settleTimer = 0,
      restoreFrame = 0;
    function setFast(value: boolean) {
      if (value === fast) return;
      fast = value;
      root.toggleAttribute('data-fast', fast);
    }

    // Only the backdrop changes resolution. Text, glass and layout remain at
    // native resolution and the same camera pose is redrawn once at rest.
    function resizeScene() {
      const pixels = width * height;
      let scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(1360000 / pixels));
      if (fast) {
        scale = mobile.matches
          ? Math.min(0.6, Math.sqrt(140000 / pixels))
          : Math.min(0.8, Math.sqrt(480000 / pixels));
      } else if (moving) scale = Math.min(0.9, Math.sqrt(300000 / pixels));
      const w = Math.round(width * scale),
        h = Math.round(height * scale);
      if (w !== canvas.width || h !== canvas.height) {
        canvas.width = w;
        canvas.height = h;
      }
    }
    function settle() {
      restoreFrame = 0;
      setFast(false);
      moving = false;
      previousTime = 0;
      if (height !== innerHeight || width !== innerWidth) measure();
      else {
        last = -1;
        request();
      }
    }
    function deferRestore() {
      clearTimeout(settleTimer);
      cancelAnimationFrame(restoreFrame);
      // Give the browser a chance to dispatch queued scroll events before
      // restoring full detail, even if the last frame missed its deadline.
      settleTimer = window.setTimeout(() => {
        restoreFrame = requestAnimationFrame(settle);
      }, 180);
    }
    function scroll() {
      if (!still) {
        const now = performance.now();
        const y = scrollY;
        // Large jumps also count as flicks when a slow device delivers events
        // in batches. Hold this mode through reversals until scrolling stops.
        const elapsed = previousTime ? Math.max(8, Math.min(40, now - previousTime)) : 16;
        if (Math.abs(y - previousY) > elapsed * (mobile.matches ? 1.1 : 2)) setFast(true);
        previousY = y;
        previousTime = now;
        moving = mobile.matches;
        if (moving || fast) deferRestore();
      }
      request();
    }
    function resize() {
      // Mobile browser bars change the viewport height many times per swipe.
      // Let CSS fill the viewport until the final size is known.
      if (mobile.matches && width === innerWidth && !still) {
        deferRestore();
      } else measure();
    }
    function position() {
      const top = Math.max(0, window.scrollY);
      let i = 0;
      while (i < frames.length - 2 && top > frames[i + 1]) i++;
      const progress = clamp((top - frames[i]) / Math.max(1, frames[i + 1] - frames[i]));
      if (i === stops.length - 1) {
        const remaining = frames[i + 1] - frames[i];
        return i + Math.min(0.5, remaining / 420) * progress;
      }
      // Slow down at reading positions, without locking the user's scroll.
      return i + progress - (0.32 * Math.sin(2 * Math.PI * progress)) / (2 * Math.PI);
    }
    function render() {
      frame = 0;
      if (disposed || document.hidden) return;
      const t = position();
      if (t === last) return;
      const previous = last;
      last = t;
      if (renderer && t > 0.012) {
        resizeScene();
        renderer.draw(t, fast);
      }
      // Beyond the opening transition the opaque 3D scene covers the lake.
      if (renderer && t >= 0.75 && previous >= 0.75) return;
      const depth = still ? 0 : smooth(0, 0.74, t);
      root.style.setProperty('--depart', String(depth));
      root.style.setProperty('--shade', String(smooth(0.05, 0.75, t)));
      if (renderer) {
        const approach = Math.min(t, 0.39);
        const verticalFov = 0.57 + 0.2 * clamp(1 - width / height);
        const waterline = 0.5 - Math.tan(camera(approach).pitch) / (2 * verticalFov);
        // Keep the new water plane and the opening photograph on one horizon.
        root.style.setProperty(
          '--align',
          String((waterline - 0.78 - depth * 0.182) * smooth(0, 0.115, t)),
        );
        root.style.setProperty('--pan', '0');
        root.style.setProperty('--rise', '0');
        root.style.setProperty('--hue', '0');
        canvas.style.opacity = String(smooth(0.012, 0.39, t));
      } else {
        // Keep the horizon in motion while the mesh or WebGL is unavailable.
        const p = still ? 0 : t;
        root.style.setProperty('--align', '0');
        root.style.setProperty('--pan', String(Math.sin(p * 1.68) * depth));
        root.style.setProperty('--rise', String(Math.cos(p * 2.2) * depth));
        root.style.setProperty('--hue', String(18 * Math.sin(p * 2.4) - 42 * smooth(3, 7, p)));
      }
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function measure() {
      width = innerWidth;
      height = innerHeight;
      const max = Math.max(0, document.documentElement.scrollHeight - height);
      frames = sections.map((el, i) => {
        if (!i) return 0;
        // Use layout coordinates. Entry animations modify visual bounds.
        const top = el.offsetTop + (el.offsetParent as HTMLElement).offsetTop;
        const offset = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        return Math.min(max, top - offset);
      });
      // On tall screens several compact sections can share the last viewport.
      // Keep the camera moving through every stop without adding blank space.
      const step = Math.min(210, max / stops.length);
      for (let i = frames.length - 2; i > 0; i--) {
        frames[i] = Math.min(frames[i], frames[i + 1] - step);
      }
      if (frames.at(-1)! < max) frames.push(max);
      last = -1;
      request();
    }
    async function initialize() {
      if (!terrain || disposed) return;
      try {
        await photo.decode();
        if (gl) {
          const { createRenderer } = await import('./renderer');
          if (disposed || gl.isContextLost()) return;
          renderer = createRenderer(gl, terrain, photo);
        } else {
          const { createFallback } = await import('./canvasRoute');
          const ctx = canvas.getContext('2d');
          if (disposed || !ctx) return;
          renderer = createFallback(ctx, terrain, photo);
        }
        last = -1;
        request();
      } catch (error) {
        console.warn('Using the lake panorama fallback.', error);
      }
    }
    function lost(e: Event) {
      e.preventDefault();
      renderer = undefined;
      canvas.style.opacity = '0';
      last = -1;
      request();
    }
    if (!still) {
      worker = new Worker(new URL('./terrain.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e: MessageEvent<Terrain>) => {
        terrain = e.data;
        worker?.terminate();
        initialize();
      };
    }
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', initialize);
    const observer = new ResizeObserver(measure);
    sections.forEach((el) => observer.observe(el));
    observer.observe(document.body);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', request);
    measure();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(settleTimer);
      cancelAnimationFrame(restoreFrame);
      setFast(false);
      worker?.terminate();
      renderer?.dispose();
      canvas.style.opacity = '0';
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', initialize);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', request);
    };
  }, [still]);
  return (
    <div className="journey" ref={scene} aria-hidden="true">
      <div className="landscape">
        <img src="/assets/lake.webp" alt="" className="lake" fetchPriority="high" />
        <div className="water" />
      </div>
      <canvas />
    </div>
  );
}
