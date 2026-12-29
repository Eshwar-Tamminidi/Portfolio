import { useLayoutEffect, useRef } from 'react';
import { portrait, smooth, timing, unit } from './animationConfig';
import { clockReveal } from './clockReveal';
import { particleBudget, sample } from './particleEngine';
import { canvas2d, pointRenderer } from './pointRenderer';

interface Scene {
  light: boolean;
  setPlaying: (state: boolean) => void;
}

// Paint the final dots once at high resolution. Scrolling and pointer movement
// never resample the face or start another animation loop.
export function DotPortrait({ light }: { light: boolean }) {
  const source = useRef<HTMLImageElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const image = source.current!;
    const canvas = surface.current!;
    const large = matchMedia('(min-width: 941px)');
    let disposed = false;

    function paint() {
      if (disposed) return;
      try {
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');
        const side = large.matches ? 1440 : 960;
        const dots = sample(image, large.matches ? portrait.detail.large : portrait.detail.small);
        canvas.width = canvas.height = side;
        dots.project(1, 0, 0, side, side, side, dots.count, light);
        const renderer = canvas2d(ctx);
        renderer.resize(side, side, 1, light);
        renderer.draw(dots.points, dots.count);
        image.hidden = true;
        canvas.hidden = false;
      } catch {
        canvas.hidden = true;
        image.hidden = false;
      }
    }

    image.decode().then(paint, () => {
      if (!disposed) image.hidden = false;
    });
    large.addEventListener('change', paint);
    return () => {
      disposed = true;
      large.removeEventListener('change', paint);
    };
  }, [light]);

  return (
    <div className="dot-portrait" role="img" aria-label="Dot portrait of Eshwar Chowdary T">
      <img
        ref={source}
        hidden
        src={portrait.source}
        alt=""
        fetchPriority="high"
        onError={(e) => {
          if (e.currentTarget.src.endsWith('.webp')) e.currentTarget.src = '/assets/eshwar.jpg';
        }}
      />
      <canvas ref={surface} aria-hidden="true" />
    </div>
  );
}

// Only the full-screen flight is animated.
export function ParticlePortrait({ light, setPlaying }: Scene) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const hero = canvas.closest('section')!;
    const portraitLayer = hero.querySelector<HTMLElement>('.dot-portrait')!;
    const photo = portraitLayer.querySelector('img')!;
    const word = hero.querySelector<HTMLElement>('.first-name')!;
    const clock = clockReveal(hero);
    let renderer: ReturnType<typeof pointRenderer> | undefined;
    let particles: ReturnType<typeof sample> | undefined;
    let frame = 0,
      last = 0,
      elapsed = 0,
      disposed = false,
      landed = false;
    let width = 0,
      height = 0,
      side = 0,
      left = 0,
      top = 0;
    let dirty = true,
      quality = 1,
      frames = 0,
      cost = 0;

    function measure() {
      const rect = portraitLayer.getBoundingClientRect();
      const home = hero.getBoundingClientRect();
      width = document.documentElement.clientWidth;
      height = innerHeight;
      side = rect.width;
      left = rect.left - home.left;
      top = rect.top - home.top;
      clock.measure();
      clock.draw(elapsed);
      dirty = true;
    }

    function sizeCanvas() {
      const dpr =
        Math.min(
          width <= timing.compactWidth ? 1.25 : portrait.maxDpr,
          Math.max(1.35, devicePixelRatio),
          Math.sqrt(portrait.maxPixels / (width * height)),
        ) * Math.sqrt(quality);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      renderer!.resize(width, height, dpr, light);
      dirty = false;
    }

    function stopFlight() {
      renderer?.dispose();
      renderer = undefined;
      canvas.hidden = true;
    }

    function draw(now: number) {
      if (disposed || document.hidden) return;
      const gap = last ? now - last : 0;
      last = now;
      elapsed += Math.min(timing.maxStep, Math.max(0, gap));
      if (elapsed >= timing.finish) {
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(draw);
      clock.draw(elapsed);
      const reveal = smooth(timing.settle, timing.finish, elapsed);
      portraitLayer.style.opacity = String(reveal);
      canvas.style.opacity = String(1 - reveal);
      if (!particles || !renderer || !side || elapsed < timing.converge) return;
      if (landed && !dirty) return;

      if (gap > 0 && gap < 100) {
        cost += gap;
        if (++frames === portrait.window) {
          if (
            cost / frames > portrait.slowFrame &&
            quality > 0.55 &&
            particles.count * quality > 2200
          ) {
            quality *= 0.72;
            dirty = true;
          }
          frames = cost = 0;
        }
      }
      try {
        if (dirty) sizeCanvas();
        const limit = Math.round(particles.count * quality);
        const progress = unit((elapsed - timing.converge) / (timing.settle - timing.converge));
        particles.project(progress, left, top, side, width, height, limit, light);
        renderer.draw(particles.points, limit);
        landed = progress === 1;
      } catch {
        stopFlight();
      }
    }

    function visibility() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden) frame = requestAnimationFrame(draw);
    }

    const resize = new ResizeObserver(measure);
    resize.observe(portraitLayer);
    resize.observe(word);
    resize.observe(hero);
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', visibility);
    canvas.addEventListener('webglcontextlost', stopFlight);
    measure();
    visibility();
    photo
      .decode()
      .then(() => {
        if (disposed) return;
        particles = sample(photo, particleBudget());
        renderer = pointRenderer(canvas);
      })
      .catch(() => {
        if (!disposed) stopFlight();
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('webglcontextlost', stopFlight);
      renderer?.dispose();
      portraitLayer.style.removeProperty('opacity');
      clock.clear();
    };
  }, [light, setPlaying]);

  return <canvas ref={ref} aria-hidden="true" className="portrait" />;
}
