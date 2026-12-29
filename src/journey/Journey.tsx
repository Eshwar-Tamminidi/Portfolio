import { useLayoutEffect, useRef, useState } from 'react';
import { camera, clamp, smooth, stops } from './route';
import type { Terrain } from './terrain.worker';

const compact = matchMedia('(pointer: coarse), (max-width: 740px)');

// Keep a single composited photo behind the mobile portfolio. Absolute scroll
// distance is independent of collapsing browser bars and lazy section heights.
function followLake(layer: HTMLElement) {
  function destination() {
    const y = Math.max(0, scrollY);
    return y / (y + 4800);
  }
  let position = destination();
  let frame = 0;
  let previous = 0;
  function paint() {
    // Pan less than half the added width so neither edge can enter the view.
    layer.style.transform = `translate3d(${-10 * position}%, 0, 0) scale(${1 + 0.32 * position})`;
  }
  function update(now: number) {
    frame = 0;
    const target = destination();
    const delta = target - position;
    const dt = previous ? Math.min(32, now - previous) : 16;
    if (Math.abs(delta) < 0.0005) {
      position = target;
      previous = 0;
    } else {
      // Ease toward the latest position, limiting movement after a long frame
      // or an instant anchor jump. Never intercept native scrolling.
      const step = Math.min(Math.abs(delta) * (1 - Math.exp(-dt / 145)), dt / 1100);
      position += Math.sign(delta) * step;
      previous = now;
      request();
    }
    paint();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  paint();
  window.addEventListener('scroll', request, { passive: true });
  return () => {
    window.removeEventListener('scroll', request);
    cancelAnimationFrame(frame);
    layer.style.removeProperty('transform');
  };
}

export function Journey({ still, scenery }: { still: boolean; scenery: boolean }) {
  const scene = useRef<HTMLDivElement>(null);
  const [mobile, setMobile] = useState(compact.matches);
  const flight = !still && (!mobile || scenery);
  useLayoutEffect(() => {
    const change = () => setMobile(compact.matches);
    compact.addEventListener('change', change);
    return () => compact.removeEventListener('change', change);
  }, []);
  useLayoutEffect(() => {
    // Keep the same photo in place while the optional viewer fades in.
    if (mobile && !still) return followLake(scene.current!.querySelector<HTMLElement>('.landscape')!);
  }, [mobile, still]);
  useLayoutEffect(() => {
    if (!flight) return;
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

    let width = innerWidth,
      height = mobile ? root.clientHeight : innerHeight;
    let fast = false,
      readyAt = 0,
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

    // Keep the optional phone landscape viewer at one resolution and level
    // of detail. Desktop flings can temporarily use the coarse mesh.
    function resizeScene() {
      const pixels = width * height;
      const budget = mobile ? 300000 : fast ? 480000 : 1360000;
      const limit = mobile ? 1 : fast ? 0.8 : 1.5;
      const scale = Math.min(devicePixelRatio, limit, Math.sqrt(budget / pixels));
      const w = Math.round(width * scale),
        h = Math.round(height * scale);
      if (w !== canvas.width || h !== canvas.height) {
        canvas.width = w;
        canvas.height = h;
      }
    }
    function settle() {
      restoreFrame = 0;
      previousTime = 0;
      setFast(false);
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
      if (!started && scrollY > 0) start();
      const now = performance.now();
      const y = scrollY;
      const elapsed = previousTime ? Math.max(8, Math.min(40, now - previousTime)) : 16;
      const speed = Math.abs(y - previousY) / elapsed;
      if (!mobile && speed > 2) setFast(true);
      previousY = y;
      previousTime = now;
      if (fast) deferRestore();
      if (terrain && !renderer && !document.hidden) prepare();
      request();
    }
    function resize() {
      if (!mobile || width !== innerWidth) measure();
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
      if (disposed || document.hidden) return;
      const target = position();
      let t = target;
      if (pose >= 0 && Math.abs(target - pose) > 0.0005) {
        request();
        const dt = Math.min(32, now - lastDraw);
        const gap = target - pose;
        const step = Math.min(
          Math.abs(gap) * (1 - Math.exp(-dt / (mobile ? 175 : 110))),
          (Math.max(1, Math.abs(gap) * 2.5) * dt) / 1000,
        );
        t = pose + Math.sign(gap) * step;
      }
      // Late terrain must fade in at the current location, even if the
      // visitor has already stopped scrolling by the time it is ready.
      const ready = renderer ? smooth(0, 750, now - readyAt) : 0;
      if (renderer && t > 0 && ready < 1) request();
      const blendEnd = 0.58;
      const opacity = String(ready * smooth(0, blendEnd, t));
      if (canvas.style.opacity !== opacity) canvas.style.opacity = opacity;
      if (t === last) return;
      pose = t;
      lastDraw = now;
      const previous = last;
      last = t;
      if (renderer && t > 0) {
        resizeScene();
        renderer.draw(t, mobile || fast);
      }
      if (mobile || (renderer && t >= 0.75 && previous >= 0.75 && ready === 1)) return;

      // Zoom from the bottom of the lake. Its horizon sits 22% above the
      // bottom, so it follows the projected waterline without exposing an edge.
      const approach = Math.min(t, blendEnd);
      const lens = 0.57 + 0.2 * clamp(1 - width / height);
      const horizon = 0.5 - Math.tan(camera(approach).pitch) / (2 * lens);
      const zoom = 1 + ((0.78 - horizon) / 0.22) * smooth(0, blendEnd, approach);
      root.style.setProperty('--zoom', String(zoom));
      root.style.setProperty('--shade', String(smooth(0.05, 0.75, t)));
      // Continue the panorama if the 3D scene is delayed or unavailable.
      const travel = Math.max(0, t - blendEnd);
      root.style.setProperty('--pan', String(Math.sin(travel * 1.68)));
      root.style.setProperty('--hue', String(18 * Math.sin(travel * 2.4) - 42 * smooth(3, 7, t)));
    }
    function request() {
      if (!frame && !document.hidden && !disposed) frame = requestAnimationFrame(render);
    }
    function measure() {
      width = innerWidth;
      height = mobile ? root.clientHeight : innerHeight;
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
        readyAt = performance.now();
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
      if (started || disposed || document.hidden) return;
      started = true;
      try {
        worker = new Worker(new URL('./terrain.worker.ts', import.meta.url), {
          type: 'module',
          name: mobile ? 'compact' : 'desktop',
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
      if (!terrain || disposed || renderer || preparing) return;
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
    // Warm the terrain during the intro so the first scroll can use it.
    const warmup = window.setTimeout(start, 250);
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
      clearTimeout(warmup);
      cancelAnimationFrame(frame);
      clearTimeout(settleTimer);
      cancelAnimationFrame(restoreFrame);
      setFast(false);
      worker?.terminate();
      renderer?.dispose();
      canvas.style.opacity = '0';
      for (const key of ['--zoom', '--pan', '--hue', '--shade']) root.style.removeProperty(key);
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restore);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [flight, mobile]);
  return (
    <div className="journey" data-mobile={mobile || undefined} ref={scene} aria-hidden="true">
      <div className="landscape">
        <img src="/assets/lake.webp" alt="" className="lake" fetchPriority="high" />
        <div className="water" />
      </div>
      {flight && <canvas />}
    </div>
  );
}
