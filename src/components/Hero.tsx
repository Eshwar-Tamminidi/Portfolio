import { ArrowDownRight, Download, CodeXml, ChevronDown, Pause, Play } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { ParticlePortrait } from './ParticlePortrait';
import { Socials } from './sections/Footer';

export function Hero({ still, toggle }: { still: boolean; toggle: () => void }) {
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const scene = hero.current!;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const image = document.querySelector('.journey img.lake') as HTMLImageElement;
    const canvas = scene.querySelector<HTMLCanvasElement>('.glass-orbs')!;
    const start = () =>
      image
        .decode()
        .then(() => import('./glassScene'))
        .then(({ mountScene }) => {
          if (!disposed) cleanup = mountScene(scene, image, still);
        })
        .catch(() => {
          /* The portrait and CSS glass remain visible if loading fails. */
        });
    const lost = (event: Event) => {
      event.preventDefault();
      cleanup?.();
      cleanup = undefined;
    };
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', start);
    start();
    return () => {
      disposed = true;
      cleanup?.();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', start);
    };
  }, [still]);
  return (
    <section id="home" ref={hero} aria-label="Introduction">
      <div className="intro wrap">
        <div className="lead">
          <div className="status">
            <i />
            Available for work
          </div>
          <h1>
            Eshwar
            <br />
            <span>Chowdary T</span>
            <b>.</b>
          </h1>
          <p className="role">
            <CodeXml />
            Full Stack Developer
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
        <div className="stage">
          <div className="cosmos" aria-hidden="true">
            <div className="halo" />
            <div className="orbit ring1">
              <i />
            </div>
            <div className="orbit ring2">
              <i />
            </div>
            <div className="orbit ring3">
              <i />
            </div>
          </div>
          <ParticlePortrait still={still} />
          <div className="orbit front" aria-hidden="true" />
          <canvas className="glass-orbs" aria-hidden="true" />
          <div className="fallback" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </div>
      </div>
      <div className="hero-foot wrap">
        <Socials />
        <a href="#about" className="explore">
          <span className="mouse" />
          <span>Scroll to explore</span>
          <ChevronDown size={16} />
        </a>
        <button
          className="motion glass pill"
          type="button"
          onClick={toggle}
          aria-pressed={!still}
          aria-label="Scene motion"
        >
          {still ? <Play /> : <Pause />} Motion {still ? 'off' : 'on'}
        </button>
      </div>
    </section>
  );
}
