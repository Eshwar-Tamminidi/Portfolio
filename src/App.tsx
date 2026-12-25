import { useEffect, useState } from 'react';
import { Journey } from './journey/Journey';
import { Navbar } from './components/ui/mini-navbar';
import { Hero } from './components/Hero';
import { About, Skills } from './components/sections/About';
import { Experience } from './components/sections/Experience';
import { ProjectsSection } from './components/sections/Projects';
import { Education } from './components/sections/Education';
import { CertificatesSection } from './components/sections/CertificatesSection';
import { Contact } from './components/sections/Contact';
import { Footer } from './components/sections/Footer';

function Portfolio({ light, toggle }: { light: boolean; toggle: () => void }) {
  const [still, setStill] = useState(
    () => localStorage.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    if (location.pathname.replace(/\/$/, '') === '/certifications') {
      history.replaceState(history.state, '', '/' + location.search + '#certifications');
    }
    // A direct link can arrive before React has inserted the target section.
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setStill(media.matches || localStorage.motion === 'off');
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.motion = still ? 'off' : 'on';
    const journey = document.querySelector('.journey')!;
    const observer = new IntersectionObserver(
      (entries) => {
        // Keep the same timing through the entire entrance even when a swipe ends.
        const fast = journey.hasAttribute('data-fast');
        for (const entry of entries) {
          entry.target.classList.toggle('quick-entry', fast && entry.isIntersecting);
          entry.target.classList.toggle('visible', entry.isIntersecting);
        }
      },
      { rootMargin: '-5% 0px -9% 0px' },
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [still]);
  return (
    <>
      <Journey still={still} />
      <Navbar light={light} toggle={toggle} />
      <main>
        <Hero
          still={still}
          toggle={() => {
            localStorage.motion = still ? 'on' : 'off';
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
  const [light, setLight] = useState(() => localStorage.theme === 'light');
  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    localStorage.theme = light ? 'light' : 'dark';
  }, [light]);
  return <Portfolio light={light} toggle={() => setLight(!light)} />;
}
