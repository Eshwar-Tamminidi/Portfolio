import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/ui/mini-navbar';
import ParticleEffectForHero from '@/components/ui/particle-effect-for-hero';
import { SplineScene } from '@/components/ui/splite';
import { Spotlight } from '@/components/ui/spotlight';
import { HeroGeometric } from '@/components/ui/shape-landing-hero';
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button';
import { Experience } from '@/components/sections/Experience';
import { ProjectsSection } from '@/components/sections/Projects';
import { Education } from '@/components/sections/Education';
import { CertificatesSection } from '@/components/sections/CertificatesSection';
import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/sections/Footer';
import Certifications from '@/pages/Certifications';

// ─────────────────────────────────────────────────────────────
// Skill categories
// ─────────────────────────────────────────────────────────────
const skillCategories = [
  { icon: '🧑‍💻', title: 'Languages', tags: ['Java', 'Python', 'SQL', 'JavaScript', 'TypeScript', 'C'] },
  { icon: '🎨', title: 'Frontend', tags: ['React', 'HTML', 'CSS', 'Responsive Web Design'] },
  { icon: '⚙️', title: 'Backend', tags: ['Spring Boot', 'Spring Data JPA', 'Django REST Framework', 'REST APIs', 'ASP.NET Core (learning)'] },
  { icon: '🗄️', title: 'Databases', tags: ['MySQL', 'Firebase'] },
  { icon: '☁️', title: 'Cloud / DevOps', tags: ['AWS (EC2, S3, Lambda – learning)', 'Docker', 'Git', 'GitHub', 'Command Line'] },
  { icon: '🧪', title: 'Testing', tags: ['Unit Testing', 'Integration Testing', 'Jest (basic)', 'Postman', 'API Testing', 'Debugging'] },
];

const conceptsTags = ['DSA', 'OOP', 'DBMS', 'Computer Networks', 'Microservices', 'System Design'];

// ─────────────────────────────────────────────────────────────
// Main portfolio page
// ─────────────────────────────────────────────────────────────
function MainPage({
  theme,
  setTheme,
}: {
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
}) {
  const [profileImageError, setProfileImageError] = useState(false);

  useEffect(() => {
    const isMobileOrTouch = window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches;
    if (isMobileOrTouch) {
      document.documentElement.style.setProperty('--cursor-x', `${window.innerWidth / 2}px`);
      document.documentElement.style.setProperty('--cursor-y', `${window.innerHeight / 2}px`);
      document.documentElement.style.setProperty('--cursor-percent-x', `50%`);
      document.documentElement.style.setProperty('--cursor-percent-y', `50%`);
      document.documentElement.style.setProperty('--cursor-offset-x', `0px`);
      document.documentElement.style.setProperty('--cursor-offset-y', `0px`);
      document.documentElement.style.setProperty('--robot-tilt-x', `0`);
      document.documentElement.style.setProperty('--robot-tilt-y', `0`);
      document.documentElement.style.setProperty('--robot-shift-x', `0px`);
      document.documentElement.style.setProperty('--robot-shift-y', `0px`);
      return;
    }

    let frameId = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let isRunning = false;

    const update = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      currentX += dx * 0.12;
      currentY += dy * 0.12;

      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const nx = currentX / vw;
      const ny = currentY / vh;
      const ox = (nx - 0.5) * 24;
      const oy = (ny - 0.5) * 24;

      document.documentElement.style.setProperty('--cursor-x', `${currentX}px`);
      document.documentElement.style.setProperty('--cursor-y', `${currentY}px`);
      document.documentElement.style.setProperty('--cursor-percent-x', `${nx * 100}%`);
      document.documentElement.style.setProperty('--cursor-percent-y', `${ny * 100}%`);
      document.documentElement.style.setProperty('--cursor-offset-x', `${ox}px`);
      document.documentElement.style.setProperty('--cursor-offset-y', `${oy}px`);
      document.documentElement.style.setProperty('--robot-tilt-x', `${(nx - 0.5) * 14}`);
      document.documentElement.style.setProperty('--robot-tilt-y', `${(0.5 - ny) * 14}`);
      document.documentElement.style.setProperty('--robot-shift-x', `${ox * 0.35}px`);
      document.documentElement.style.setProperty('--robot-shift-y', `${oy * 0.35}px`);

      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        frameId = requestAnimationFrame(update);
      } else {
        isRunning = false;
      }
    };

    const startUpdate = () => {
      if (!isRunning) {
        isRunning = true;
        frameId = requestAnimationFrame(update);
      }
    };

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      startUpdate();
    };

    const onLeave = () => {
      targetX = window.innerWidth / 2;
      targetY = window.innerHeight / 2;
      startUpdate();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const isDark = theme === 'dark';

  return (
    <div className="demo-page" data-theme={theme}>
      {/* ── Particle background ── */}
      <div className="demo-background" aria-hidden="true">
        <ParticleEffectForHero />
      </div>

      <Navbar
        isDark={isDark}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />

      <main className="demo-main">

        {/* ══════════════════ HERO ══════════════════ */}
        <section className="demo-hero" id="home">
          <HeroGeometric badge="Portfolio" title1="Eshwar" title2="Chowdary T" />

          <div className="hero-content">
            <div className="demo-profile-card" aria-label="Profile picture of Eshwar Chowdary T">
              {!profileImageError ? (
                <img
                  className="demo-profile-image"
                  src="/assets/eshwar.jpg"
                  alt="Portrait of Eshwar Chowdary T"
                  onError={() => setProfileImageError(true)}
                />
              ) : (
                <div className="demo-profile-fallback" aria-hidden="true">ECT</div>
              )}
            </div>
            <h1 className="demo-title">Eshwar Chowdary T</h1>
            <p className="demo-support">
              Software Developer aspirant with hands-on experience in Java, Spring Boot,
              React, TypeScript, and REST APIs. Passionate about building secure, reliable,
              cloud-ready products.
            </p>
            <LiquidMetalButton
              label="Know More"
              onClick={() => {
                const el = document.getElementById('about');
                if (el) {
                  const y = el.getBoundingClientRect().top + window.scrollY - 90;
                  window.scrollTo({ top: y, behavior: 'smooth' });
                }
              }}
            />
          </div>
        </section>

        {/* ══════════════════ ABOUT ══════════════════ */}
        <section className="about-section" id="about">
          <motion.div
            className="about-card"
            initial={{ opacity: 0, y: 55, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.75, ease: [0.23, 0.86, 0.39, 0.96] }}
          >
            <motion.div
              className="about-copy"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6, ease: [0.23, 0.86, 0.39, 0.96] }}
            >
              <p className="about-eyebrow">About</p>
              <h2 className="about-title">Software Developer aspirant</h2>
              <p className="about-description">
                Software Developer aspirant with hands-on experience in Java, Spring Boot,
                React, TypeScript, and REST APIs. Strong foundation in Data Structures,
                Object-Oriented Programming, Database Management Systems, and Software Engineering
                principles. Experienced building scalable full-stack applications, writing unit and
                integration tests, and collaborating via Git-based workflows. Eager to learn backend
                technologies including C# and ASP.NET Core. Familiar with AWS, Docker, and
                microservices architecture. Passionate about cloud-native product engineering and
                building secure, reliable software.
              </p>
            </motion.div>
            <motion.div
              className="about-visual"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.7, ease: [0.23, 0.86, 0.39, 0.96] }}
            >
              <Spotlight className="about-spotlight" fill="white" />
              <SplineScene
                scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                className="about-robot-scene"
              />
            </motion.div>
          </motion.div>
        </section>

        {/* ══════════════════ SKILLS ══════════════════ */}
        <section className="skills-section" id="skills">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="skills-eyebrow">Skills</p>
            <h2 className="skills-title">Technologies &amp; Tools</h2>
          </motion.div>

          <div className="skills-grid">
            {skillCategories.map((cat, index) => (
              <motion.div
                className="skill-card"
                key={cat.title}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.07, duration: 0.5 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
              >
                <div className="skill-card-icon">{cat.icon}</div>
                <h3 className="skill-card-title">{cat.title}</h3>
                <div className="skill-tags">
                  {cat.tags.map((tag) => (
                    <span className="skill-tag" key={tag}>{tag}</span>
                  ))}
                </div>
              </motion.div>
            ))}

            <motion.div
              className="skill-card skill-card--wide"
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: skillCategories.length * 0.07, duration: 0.5 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <div className="skill-card-icon">💡</div>
              <h3 className="skill-card-title">Concepts</h3>
              <div className="skill-tags">
                {conceptsTags.map((tag) => (
                  <span className="skill-tag" key={tag}>{tag}</span>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ══════════════════ EXPERIENCE ══════════════════ */}
        <Experience />

        {/* ══════════════════ PROJECTS ══════════════════ */}
        <ProjectsSection />

        {/* ══════════════════ EDUCATION ══════════════════ */}
        <Education />

        {/* ══════════════════ CERTIFICATIONS ══════════════════ */}
        <CertificatesSection />

        {/* ══════════════════ CONTACT ══════════════════ */}
        <Contact />

        {/* ══════════════════ FOOTER ══════════════════ */}
        <Footer />

      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Root app with routing + shared theme state
// ─────────────────────────────────────────────────────────────
function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <Routes>
      <Route path="/" element={<MainPage theme={theme} setTheme={setTheme} />} />
      <Route path="/certifications" element={<Certifications />} />
    </Routes>
  );
}

export default App;
