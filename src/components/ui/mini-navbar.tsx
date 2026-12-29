import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Mountain, Sun, X } from 'lucide-react';

const links = ['Home', 'About', 'Skills', 'Projects', 'Experience'];
const extra = ['Education', 'Certifications', 'Contact'];

type NavbarProps = {
  light: boolean;
  toggle: () => void;
  scenery: boolean;
  setScenery: (value: boolean) => void;
};

export function Navbar({ light, toggle, scenery, setScenery }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const viewLabel = scenery ? 'Return to portfolio' : 'View landscape only';
  const [active, setActive] = useState('home');
  const header = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) {
      header.current?.querySelector<HTMLElement>('nav a[aria-current]')?.focus({ preventScroll: true });
    }
  }, [open]);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
    let starts: number[] = [];
    let pageHeight = 0;
    let previous = -1;
    function update() {
      const y = scrollY;
      const height = innerHeight;
      let current = starts.length - 1;
      while (current > 0 && starts[current] >= y + height * 0.38) current--;
      if (current !== previous) {
        previous = current;
        setActive(sections[current]?.id ?? 'home');
      }
      header.current?.classList.toggle('scrolled', y > 40);
      const fraction = Math.max(0, Math.min(1, y / Math.max(1, pageHeight - height)));
      progress.current!.style.transform = `scaleX(${fraction})`;
    }
    // Read layout only when section sizes change, never for every scroll event.
    function measure() {
      pageHeight = document.documentElement.scrollHeight;
      starts = sections.map((s) => s.offsetTop + (s.offsetParent as HTMLElement).offsetTop);
      update();
    }
    const dismiss = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (menu.current?.getAttribute('aria-expanded') === 'true')
          menu.current.focus({ preventScroll: true });
        setOpen(false);
        setScenery(false);
      }
    };
    measure();
    window.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(measure);
    sections.forEach((s) => observer.observe(s));
    observer.observe(document.body);
    window.addEventListener('resize', update);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('scroll', update);
      observer.disconnect();
      window.removeEventListener('resize', update);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  return (
    <header ref={header} data-scenery={scenery}>
      <div className="topbar">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <img src="/e.svg" width="42" height="38" alt="" />
          Eshwar<span>.</span>
        </a>
        <nav aria-label="Main" className={'glass ' + (open ? 'open' : '')} id="navigation">
          {[...links, ...extra].map((label) => (
            <a
              key={label}
              href={'#' + label.toLowerCase()}
              onClick={() => setOpen(false)}
              aria-current={active === label.toLowerCase() ? 'location' : undefined}
              className={extra.includes(label) ? 'extra' : ''}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="controls">
          <button
            type="button"
            className="glass circle"
            onClick={toggle}
            aria-label={'Switch to ' + (light ? 'dark' : 'light') + ' theme'}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <a href="#contact" className="glass pill talk" onClick={() => setOpen(false)}>
            Let’s talk <ArrowUpRight />
          </a>
          <button
            type="button"
            ref={menu}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="glass circle menu"
            onClick={() => setOpen(!open)}
            aria-controls="navigation"
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </button>
          <button
            type="button"
            className="glass circle scenery-toggle"
            aria-label={viewLabel}
            title={viewLabel}
            onClick={() => {
              setOpen(false);
              setScenery(!scenery);
            }}
          >
            {scenery ? <X /> : <Mountain />}
          </button>
        </div>
      </div>
      <div className="scroll-progress" aria-hidden="true" ref={progress} />
    </header>
  );
}
