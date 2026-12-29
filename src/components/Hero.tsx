import {
  ArrowDownRight,
  ArrowRight,
  Download,
  CodeXml,
  ChevronDown,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DotPortrait, ParticlePortrait } from './ParticlePortrait';
import { Socials } from './sections/Footer';
import ring from '../assets/orbit/ring.png';
import crystal from '../assets/orbit/crystal.png';
import orb from '../assets/orbit/orb.png';

const sessionKey = 'eshwar.intro';
function shouldPlay() {
  if (scrollY || (location.hash && location.hash !== '#home') || location.pathname !== '/')
    return false;
  try {
    return !sessionStorage.getItem(sessionKey);
  } catch {
    return true;
  }
}

const dial = (
  <div className="dial" aria-hidden="true">
    <div className="orbit" />
    <svg className="dial-marks" viewBox="0 0 500 500">
      <path
        d="M15 250A235 235 0 0 1 485 250"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".42"
        strokeWidth=".65"
      />
      {Array.from({ length: 61 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 3} 250 250)`}
          d={i % 6 ? 'M8 250h2' : 'M1 250h9'}
          stroke="currentColor"
          strokeWidth=".9"
          opacity={i % 6 ? 0.5 : 1}
        />
      ))}
    </svg>
    <img className="orbit-ring" src={ring} alt="" />
    <img className="orbit-crystal" src={crystal} alt="" />
    <img className="orbit-orb" src={orb} alt="" />
  </div>
);

export function Hero({
  still,
  toggle,
  light,
}: {
  still: boolean;
  toggle: () => void;
  light: boolean;
}) {
  const [playing, setPlaying] = useState(() => !still && shouldPlay());
  const running = playing && !still;
  const skip = useRef<HTMLButtonElement>(null);
  const replay = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (still) setPlaying(false);
    if (!running) return;
    try {
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      /* Browsing with storage disabled still supports skip and replay. */
    }
    if (document.activeElement === replay.current) skip.current?.focus({ preventScroll: true });
  }, [running, still]);

  useEffect(() => {
    if (!running) return;
    const finish = () => setPlaying(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    const focus = (e: FocusEvent) => {
      if (e.target !== skip.current) finish();
    };
    const scroll = () => {
      if (scrollY !== 0) finish();
    };
    let timeout = 0;
    function watchdog() {
      clearTimeout(timeout);
      if (!document.hidden) timeout = window.setTimeout(finish, 5200);
    }
    watchdog();
    document.addEventListener('visibilitychange', watchdog);
    window.addEventListener('keydown', key);
    window.addEventListener('focusin', focus);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('wheel', finish, { passive: true });
    window.addEventListener('touchmove', finish, { passive: true });
    window.addEventListener('hashchange', finish);
    scroll();
    return () => {
      clearTimeout(timeout);
      document.removeEventListener('visibilitychange', watchdog);
      window.removeEventListener('keydown', key);
      window.removeEventListener('focusin', focus);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('wheel', finish);
      window.removeEventListener('touchmove', finish);
      window.removeEventListener('hashchange', finish);
    };
  }, [running]);

  return (
    <section id="home" aria-label="Introduction" data-intro={running || undefined}>
      <div className="veil" aria-hidden="true" />
      <div className="clock" aria-hidden="true">
        <i className="ripple" />
        <i className="hand" />
        <i className="pivot" />
      </div>
      {running && (
        <button type="button" ref={skip} className="skip-intro" onClick={() => setPlaying(false)}>
          Skip intro <ArrowRight size={16} />
        </button>
      )}
      <div className="intro wrap">
        <div className="lead">
          <div className="status">
            <i />
            Available for work
          </div>
          <h1 aria-label="Eshwar Chowdary T">
            <span className="first-name">
              {[...'Eshwar'].map((letter) => (
                <span key={letter}>{letter}</span>
              ))}
            </span>{' '}
            <span className="surname">
              Chowdary T<b>.</b>
            </span>
          </h1>
          <div className="stage">
            {dial}
            <DotPortrait light={light} />
          </div>
          <p className="role">
            <CodeXml /> Full Stack Developer
          </p>
          <p className="summary">
            I build web apps with React, TypeScript and Java, from the interface to the APIs behind
            it.
          </p>
          <div className="actions">
            <a className="primary pill" href="#projects">
              View projects <ArrowDownRight />
            </a>
            <a className="glass pill" href="/Eshwar-Chowdary-T.pdf" download>
              Download CV <Download />
            </a>
          </div>
        </div>
      </div>
      {running && <ParticlePortrait light={light} setPlaying={setPlaying} />}
      <div className="hero-foot wrap">
        <Socials />
        <a href="#about" className="explore">
          <span className="mouse" />
          <span>Scroll to explore</span>
          <ChevronDown size={16} />
        </a>
        <div className="playback">
          {!still && (
            <button
              type="button"
              className="replay"
              ref={replay}
              aria-label="Replay intro"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'instant' });
                setPlaying(true);
              }}
            >
              <RotateCcw size={16} />
              <span>Replay intro</span>
            </button>
          )}
          <button
            className="motion glass pill"
            type="button"
            onClick={toggle}
            aria-pressed={!still}
            aria-label="Scene motion"
          >
            {still ? <Play /> : <Pause />}
            <span>Motion {still ? 'off' : 'on'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
