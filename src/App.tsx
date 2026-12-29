import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Journey } from './journey/Journey';
import { Navbar } from './components/ui/mini-navbar';
import { Hero } from './components/Hero';
import { About, Skills } from './components/sections/About';
import { Experience } from './components/sections/Experience';
import { ProjectsSection } from './components/sections/Projects';
import { Education } from './components/sections/Education';
import { Contact } from './components/sections/Contact';
import { Footer } from './components/sections/Footer';

const Gallery = lazy(() => import('./components/sections/CertificatesSection'));

function CertificatesSection() {
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(
    () => location.hash === '#certifications' || location.pathname.startsWith('/certifications'),
  );
  useEffect(() => {
    if (near) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: '1300px 0px' },
    );
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, [near]);
  return (
    <section
      ref={section}
      className="wrap chapter reveal"
      id="certifications"
      aria-label="Certifications"
    >
      <Suspense fallback={<div className="gallery-space" />}>
        {near ? <Gallery /> : <div className="gallery-space" />}
      </Suspense>
    </section>
  );
}

function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Private browsing can disable storage. */
  }
}

function Portfolio({ light, toggle }: { light: boolean; toggle: () => void }) {
  const [scenery, setScenery] = useState(false);
  const [still, setStill] = useState(
    () =>
      readPreference('motion') === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    if (location.pathname.replace(/\/$/, '') === '/certifications') {
      history.replaceState(history.state, '', '/' + location.search + '#certifications');
    }
    // A direct link can arrive before React has inserted the target section.
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setStill(media.matches || readPreference('motion') === 'off');
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.motion = still ? 'off' : 'on';
    const mobile = matchMedia('(pointer: coarse), (max-width: 740px)');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('visible', entry.isIntersecting);
          // A return swipe should find the content ready to read.
          if (mobile.matches && entry.isIntersecting) observer.unobserve(entry.target);
        }
      },
      { rootMargin: mobile.matches ? '80px 0px' : '-5% 0px -9% 0px' },
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [still]);
  return (
    <>
      <Journey still={still} scenery={scenery} />
      <Navbar light={light} toggle={toggle} scenery={scenery} setScenery={setScenery} />
      <main>
        <Hero
          light={light}
          still={still}
          toggle={() => {
            remember('motion', still ? 'on' : 'off');
            setStill(!still);
          }}
        />
        <div className="chapters">
          <About />
          <Skills />
          <ProjectsSection />
          <Experience />
          <Education />
          <CertificatesSection />
          <Contact />
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  const [light, setLight] = useState(() => readPreference('theme') === 'light');
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    remember('theme', light ? 'light' : 'dark');
  }, [light]);
  return <Portfolio light={light} toggle={() => setLight(!light)} />;
}
