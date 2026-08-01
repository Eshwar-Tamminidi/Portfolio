import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

const moreItems = [
  { label: '🗂️ Projects', href: '#projects' },
  { label: '🎓 Education', href: '#education' },
  { label: '📜 Certifications', href: '#certifications' },
  { label: '🏆 All Credentials Page', href: '/certifications', external: true },
];

type NavbarProps = {
  isDark: boolean;
  onToggleTheme: () => void;
};

export function Navbar({ isDark, onToggleTheme }: NavbarProps) {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  // Smooth scroll handler with offset for fixed navbar
  const scrollTo = (href: string) => {
    if (window.location.pathname !== '/') {
      navigate('/' + href);
      return;
    }

    const id = href.replace('#', '');
    const element = document.getElementById(id);
    if (element) {
      const navOffset = 90;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - navOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  const handleLinkClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setDropdownOpen(false);
    scrollTo(href);
  };

  const handleMoreItemClick = (item: (typeof moreItems)[0]) => {
    setDropdownOpen(false);
    setMobileOpen(false);
    if (item.external) {
      navigate(item.href);
    } else {
      scrollTo(item.href);
    }
  };

  return (
    <header className="mini-navbar-wrap">
      <nav className="mini-navbar" aria-label="Primary">
        <div className="mini-navbar-bg" />
        {/* Brand */}
        <a
          className="brand"
          href="#home"
          onClick={(e) => handleLinkClick(e, '#home')}
        >
          <span className="brand-mark">E</span>
          <span className="brand-copy">
            <strong>Eshwar's</strong>
            <span>Portfolio</span>
          </span>
        </a>

        {/* Desktop nav links */}
        <div className="nav-links nav-links--desktop">
          {navItems.map((item) => (
            <a
              key={item.label}
              className="nav-link"
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}

          {/* More dropdown */}
          <div className="nav-more-wrap" ref={dropRef}>
            <button
              className="nav-link nav-more-btn"
              type="button"
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen((o) => !o)}
            >
              More
              <motion.span
                className="nav-more-chevron"
                animate={{ rotate: dropdownOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                ▾
              </motion.span>
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  className="nav-dropdown"
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  {moreItems.map((item) => (
                    <button
                      key={item.label}
                      className="nav-dropdown-item"
                      onClick={() => handleMoreItemClick(item)}
                    >
                      {item.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right side: theme toggle + hamburger */}
        <div className="navbar-right">
          <button
            className="theme-toggle"
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
            aria-pressed={!isDark}
          >
            <span className="theme-toggle-track">
              <span className="theme-toggle-thumb" />
            </span>
            <span className="theme-toggle-label">{isDark ? 'Dark' : 'Light'}</span>
          </button>

          {/* Hamburger button - mobile only */}
          <button
            className="hamburger-btn"
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            <span className={`hamburger-bar top${mobileOpen ? ' open' : ''}`} />
            <span className={`hamburger-bar mid${mobileOpen ? ' open' : ''}`} />
            <span className={`hamburger-bar bot${mobileOpen ? ' open' : ''}`} />
          </button>
        </div>
      </nav>

      {/* Mobile slide-down menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, y: -16, scaleY: 0.92 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -16, scaleY: 0.92 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="mobile-menu-links">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  className="mobile-nav-link"
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                >
                  {item.label}
                </a>
              ))}
              <div className="mobile-menu-divider" />
              {moreItems.map((item) => (
                <button
                  key={item.label}
                  className="mobile-nav-link mobile-nav-link--more"
                  onClick={() => handleMoreItemClick(item)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
