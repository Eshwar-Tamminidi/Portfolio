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
    let gl: WebGL2RenderingContext | null = null;
    let started = false,
      preparing = false;

    const mobile = matchMedia('(pointer: coarse), (max-width: 740px)');
    let width = innerWidth,
      height = innerHeight;
    let fast = false,
      rapid = false,
      pose = -1,
      lastDraw = 0,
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
      const budget = mobile.matches ? 800000 : 1360000;
      let scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(budget / pixels));
      if (fast) {
        scale = mobile.matches
          ? Math.min(0.68, Math.sqrt(150000 / pixels))
          : Math.min(0.8, Math.sqrt(480000 / pixels));
      }
      const w = Math.round(width * scale),
        h = Math.round(height * scale);
      if (w !== canvas.width || h !== canvas.height) {
        canvas.width = w;
        canvas.height = h;
      }
    }
    function settle() {
      restoreFrame = 0;
      rapid = false;
      previousTime = 0;
      if (!mobile.matches || !renderer) setFast(false);
      if (terrain && !renderer && !document.hidden) prepare();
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
      if (still) return;
      if (!started && scrollY > 0) start();
      const now = performance.now();
      const y = scrollY;
      const elapsed = previousTime ? Math.max(8, Math.min(40, now - previousTime)) : 16;
      const speed = Math.abs(y - previousY) / elapsed;
      rapid = mobile.matches && speed > 1.4;
      if (mobile.matches || speed > 2) setFast(true);
      previousY = y;
      previousTime = now;
      if (fast) deferRestore();
      // Let the compositor handle high-speed flicks. Keep the existing frame
      // until inertia slows down instead of drawing every intermediate view.
      if (rapid) return;
      if (terrain && !renderer && !document.hidden) prepare();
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
    function render(now: number) {
      frame = 0;
      if (disposed || document.hidden || rapid) return;
      const target = position();
      let t = target;
      if (mobile.matches && !still) {
        // Keep the lake stationary while the worker is preparing the terrain.
        if (!renderer) t = 0;
        else if (pose >= 0 && Math.abs(target - pose) > 0.003) {
          request();
          const dt = Math.min(50, now - lastDraw);
          if (dt < 32) return;
          // Follow the latest scroll position with a gentle ease-out. Bound
          // the travel per frame, but avoid queuing a long flight on a link jump.
          const gap = target - pose;
          const step = Math.min(
            Math.abs(gap) * (1 - Math.exp(-dt / 135)),
            (Math.max(1.25, Math.abs(gap) * 2.5) * dt) / 1000,
          );
          t = pose + Math.sign(gap) * step;
          setFast(true);
        } else if (!previousTime) setFast(false);
      }
      if (t === last) return;
      pose = t;
      lastDraw = now;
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
      if (!frame && !document.hidden && !disposed) frame = requestAnimationFrame(render);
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
      if (!terrain || disposed || preparing) return;
      preparing = true;
      try {
        await photo.decode();
        if (gl) {
          const { createRenderer } = await import('./renderer');
          if (disposed || gl.isContextLost()) return;
          renderer = createRenderer(gl, terrain, photo);
          // Only patch bounds are needed on the CPU once the mesh is uploaded.
          terrain = undefined;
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
      } finally {
        preparing = false;
      }
    }
    function lost(e: Event) {
      e.preventDefault();
      renderer = undefined;
      canvas.style.opacity = '0';
      last = -1;
      request();
    }
    function start() {
      if (started || still || disposed || document.hidden) return;
      started = true;
      try {
        worker = new Worker(new URL('./terrain.worker.ts', import.meta.url), {
          type: 'module',
          name: mobile.matches ? 'compact' : 'desktop',
        });
        worker.onmessage = (e: MessageEvent<Terrain>) => {
          terrain = e.data;
          worker?.terminate();
          worker = undefined;
          if (!document.hidden) prepare();
        };
        worker.onerror = () => worker?.terminate();
      } catch {
        /* The lake panorama remains usable when workers are blocked. */
      }
    }
    function prepare() {
      if (!terrain || disposed || renderer || preparing || rapid) return;
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        powerPreference: 'low-power',
      });
      initialize();
    }
    function restore() {
      started = false;
      start();
    }
    function visibility() {
      if (document.hidden) return;
      if (!started && scrollY > 0) start();
      else if (terrain && !renderer) prepare();
      request();
    }
    if (scrollY > 0) start();
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restore);
    const observer = new ResizeObserver(measure);
    sections.forEach((el) => observer.observe(el));
    observer.observe(document.body);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', visibility);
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
      canvas.removeEventListener('webglcontextrestored', restore);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', visibility);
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
