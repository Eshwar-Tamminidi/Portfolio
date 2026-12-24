import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Mountain, Sun, X } from 'lucide-react';

const links = ['Home', 'About', 'Skills', 'Projects', 'Experience'];
const extra = ['Education', 'Certifications', 'Contact'];

export function Navbar({ light, toggle }: { light: boolean; toggle: () => void }) {
  const [open, setOpen] = useState(false);
  const [scenery, setScenery] = useState(false);
  const viewLabel = scenery ? 'Return to portfolio' : 'View landscape only';
  const [active, setActive] = useState('home');
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const update = () => {
      const current = sections.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.38).at(-1);
      setActive(current?.id ?? 'home');
      header.current?.classList.toggle('scrolled', scrollY > 40);
      const range = document.documentElement.scrollHeight - innerHeight;
      header.current?.style.setProperty('--progress', String(range ? scrollY / range : 0));
    };
    const dismiss = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setScenery(false);
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener('resize', update);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('scroll', update);
      observer.disconnect();
      window.removeEventListener('resize', update);
      document.removeEventListener('pointerdown', dismiss);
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
            aria-label="Menu"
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
    </header>
  );
}
