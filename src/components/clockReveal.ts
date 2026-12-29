import { smooth, timing, unit } from './animationConfig';

const pi = Math.PI;
const settle = (t: number) => 1 - (1 - t) ** 3 * Math.cos(t * 2.6);

export function clockReveal(hero: HTMLElement) {
  const find = (selector: string) => hero.querySelector<HTMLElement>(selector)!;
  const word = find('.first-name');
  const letters = Array.from(word.children) as HTMLElement[];
  const pivot = find('.pivot');
  const ripple = find('.ripple');
  const hand = find('.hand');
  const veil = find('.veil');
  let control: HTMLElement | null = null;
  const header = document.querySelector('header')!;
  const support = [
    '.surname',
    '.status',
    '.role',
    '.summary',
    '.actions',
    '.hero-foot',
    '.dial',
  ].map(find);
  const surname = support[0];
  const items = [...support, ...letters, word, header, veil, hand, pivot, ripple];
  const centers = new Float64Array(letters.length);
  let dx = 0,
    dy = 0,
    scale = 1,
    radius = 0;

  function measure() {
    // Read the actual glyph layout at its resting size, including variable font
    // metrics and tracking. All reads happen together, only on geometry changes.
    control = hero.querySelector<HTMLElement>('.skip-intro');
    word.style.transform = 'none';
    for (const letter of letters) letter.style.transform = 'none';
    const box = word.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    const height = innerHeight;
    dx = (width - box.width) / 2 - box.left;
    dy = (height - box.height) / 2 - box.top;
    scale = Math.min(width * 0.81, height * 1.12, 1100) / box.width;
    radius = Math.min(height * 0.34, box.width * scale * 0.432);
    for (let i = 0; i < letters.length; i++) {
      const glyph = letters[i].getBoundingClientRect();
      centers[i] = (glyph.left + glyph.width / 2 - box.left - box.width / 2) * scale;
    }
    hand.style.width = radius + 'px';
  }

  function draw(t: number) {
    const sweep = unit((t - timing.sweep) / (timing.release - timing.sweep));
    const reach =
      smooth(timing.extend, timing.sweep, t) *
      (1 - smooth(timing.release, timing.release + timing.retract, t));
    hand.style.transform = `rotate(${180 * sweep}deg) scaleX(${reach})`;
    hand.style.opacity = String(
      smooth(timing.extend, timing.extend + 80, t) *
        (1 - smooth(timing.release, timing.release + timing.retract, t)),
    );
    pivot.style.transform = `scale(${settle(unit(t / 330)) * (1 + 0.055 * Math.sin(t / 98))})`;
    pivot.style.opacity = String(1 - smooth(timing.converge, timing.converge + 35, t));
    ripple.style.transform = `scale(${1 - (1 - unit(t / 600)) ** 2})`;
    ripple.style.opacity = String(smooth(0, 100, t) * (1 - smooth(100, 590, t)));

    const travel = 1 - smooth(timing.moveName, timing.landName, t);
    word.style.transform = `translate3d(${dx * travel}px,${dy * travel}px,0) scale(${1 + (scale - 1) * travel})`;
    for (let i = 0; i < letters.length; i++) {
      const fraction = i / (letters.length - 1);
      const release = timing.sweep + (timing.release - timing.sweep) * fraction;
      const u = unit((t - release) / timing.flight);
      const style = letters[i].style;
      style.opacity = String(smooth(0, 0.34, u));
      if (t < release || u === 1) {
        style.transform = 'none';
        continue;
      }
      // x = -r cos(a), y = -r sin(a). Advance along the hand's arc for
      // the first few frames, then bend away towards the measured glyph.
      const angle = pi * (fraction + 0.088 * (1 - (1 - u) ** 4));
      const remaining = 1 - (smooth(0, 0.85, u) + 0.024 * Math.sin(pi * u) * u);
      const x = (-radius * Math.cos(angle) - centers[i]) * remaining;
      const y = -radius * (Math.sin(angle) * remaining + 0.12 * Math.sin(pi * u) ** 2 * (1 - u));
      const size = 0.065 + 0.935 * settle(u) + 0.045 * Math.sin(pi * u) * u;
      style.transform = `translate3d(${x / scale}px,${y / scale}px,0) rotate(${(fraction - 0.45) * 32 * remaining}deg) scale(${size})`;
    }
    veil.style.opacity = String(1 - smooth(timing.revealLake, timing.finish, t));
    if (control) {
      control.style.opacity = String(1 - smooth(timing.revealNav - 250, timing.revealNav, t));
      control.hidden = t >= timing.revealNav;
    }
    if (t >= timing.revealNav && !hero.hasAttribute('data-landed'))
      hero.setAttribute('data-landed', '');
    header.style.opacity = String(smooth(timing.revealNav, timing.revealNav + timing.fade, t));
    for (let i = 0; i < support.length; i++) {
      // On a stacked layout the word passes through the surname's resting box.
      const start =
        support[i] === surname && dy > 0
          ? timing.landName - 90
          : timing.revealContent + timing.stagger * i;
      const amount = smooth(start, start + timing.fade, t);
      const style = support[i].style;
      style.opacity = String(amount);
      style.transform = `translateY(${(1 - amount) * 14}px)`;
    }
  }

  function clear() {
    for (const item of items) {
      item.style.removeProperty('opacity');
      item.style.removeProperty('transform');
    }
    hero.removeAttribute('data-landed');
    hand.style.removeProperty('width');
  }
  return { measure, draw, clear };
}
