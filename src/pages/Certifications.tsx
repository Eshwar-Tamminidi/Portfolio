import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button';
import { certificates, Certificate } from '@/data/certificates';

// ── Floating background shapes ─────────────────────────────────
function FloatingShape({
  style,
  delay,
  gradient,
  rotate,
  width,
  height,
}: {
  style?: React.CSSProperties;
  delay?: number;
  gradient?: string;
  rotate?: number;
  width?: number;
  height?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -80 }}
      animate={{ opacity: 1, y: [0, 18, 0] }}
      transition={{
        opacity: { duration: 1.5, delay },
        y: { duration: 10, repeat: Infinity, ease: 'easeInOut', delay },
      }}
      style={{ position: 'absolute', pointerEvents: 'none', ...style }}
    >
      <div
        style={{
          width: width ?? 400,
          height: height ?? 100,
          borderRadius: 50,
          background: gradient ?? 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(168,85,247,0.06))',
          border: '1px solid rgba(255,255,255,0.08)',
          transform: `rotate(${rotate ?? 0}deg)`,
        }}
      />
    </motion.div>
  );
}

// ── Clean Certificate Card (Directly Clickable) ───────────────
function CertCard({
  cert,
  index,
  onClick,
}: {
  cert: Certificate;
  index: number;
  onClick: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glow, setGlow] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (px - 0.5) * 14, y: -(py - 0.5) * 14 });
    setGlow({ x: px * 100, y: py * 100 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setGlow({ x: 50, y: 50 });
  };

  return (
    <motion.div
      ref={cardRef}
      className="cert-card cert-card--clickable"
      initial={{ opacity: 0, y: 35, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.04, duration: 0.45, ease: [0.23, 0.86, 0.39, 0.96] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transform: `perspective(900px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
        transition: tilt.x === 0 && tilt.y === 0 ? 'transform 0.4s ease' : 'transform 0.05s ease',
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Dynamic cursor glow */}
      <div
        className="cert-card-glow"
        style={{
          background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, ${cert.color}30, transparent 65%)`,
        }}
      />

      <div className="cert-card-body" style={{ transform: 'translateZ(20px)' }}>
        <div className="cert-card-top">
          <div
            className="cert-icon-wrap"
            style={{ background: cert.color + '22', border: `1px solid ${cert.color}44` }}
          >
            <span className="cert-icon">{cert.icon}</span>
          </div>
          <span className="cert-category-badge" style={{ color: cert.color, borderColor: cert.color + '44', background: cert.color + '12' }}>
            {cert.category}
          </span>
        </div>

        <h3 className="cert-name">{cert.title}</h3>
        <p className="cert-issuer">{cert.issuer}</p>

        {cert.description && <p className="cert-description">{cert.description}</p>}

        <div className="cert-card-footer">
          <div className="cert-tags-wrap">
            {cert.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="cert-tag">
                {tag}
              </span>
            ))}
          </div>
          <span className="cert-date-text">📅 {cert.date}</span>
        </div>
      </div>
    </motion.div>
  );
}

// ── Main Certifications Page ───────────────────────────────────
export default function Certifications() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeModalCert, setActiveModalCert] = useState<Certificate | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') setTheme(stored);
    document.documentElement.dataset.theme = stored ?? 'dark';
  }, []);

  // Keyboard navigation for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeModalCert) return;
      if (e.key === 'Escape') {
        setActiveModalCert(null);
      } else if (e.key === 'ArrowRight') {
        handleNextModal();
      } else if (e.key === 'ArrowLeft') {
        handlePrevModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalCert]);

  // Categories list
  const categories = useMemo(() => {
    const cats = Array.from(new Set(certificates.map((c) => c.category)));
    return ['All', ...cats];
  }, []);

  // Filtered certificates list
  const filteredCertificates = useMemo(() => {
    return certificates.filter((cert) => {
      if (selectedCategory !== 'All' && cert.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = cert.title.toLowerCase().includes(q);
        const matchIssuer = cert.issuer.toLowerCase().includes(q);
        const matchCategory = cert.category.toLowerCase().includes(q);
        const matchTags = cert.tags.some((t) => t.toLowerCase().includes(q));
        return matchTitle || matchIssuer || matchCategory || matchTags;
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  // Modal navigation helpers
  const handleNextModal = () => {
    if (!activeModalCert) return;
    const list = filteredCertificates.length > 0 ? filteredCertificates : certificates;
    const currentIndex = list.findIndex((c) => c.id === activeModalCert.id);
    const nextIndex = (currentIndex + 1) % list.length;
    setActiveModalCert(list[nextIndex]);
  };

  const handlePrevModal = () => {
    if (!activeModalCert) return;
    const list = filteredCertificates.length > 0 ? filteredCertificates : certificates;
    const currentIndex = list.findIndex((c) => c.id === activeModalCert.id);
    const prevIndex = (currentIndex - 1 + list.length) % list.length;
    setActiveModalCert(list[prevIndex]);
  };

  return (
    <div className="certs-page demo-page" data-theme={theme}>
      {/* Decorative background shapes */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <FloatingShape
          style={{ top: -40, left: -80 }}
          delay={0.2}
          rotate={-35}
          width={550}
          height={130}
          gradient="linear-gradient(135deg, rgba(99,102,241,0.25), rgba(168,85,247,0.08))"
        />
        <FloatingShape
          style={{ top: 60, right: -60 }}
          delay={0.5}
          rotate={30}
          width={450}
          height={115}
          gradient="linear-gradient(135deg, rgba(168,85,247,0.2), rgba(99,102,241,0.07))"
        />
        <FloatingShape
          style={{ bottom: '25%', right: -20 }}
          delay={0.3}
          rotate={-20}
          width={380}
          height={95}
          gradient="linear-gradient(135deg, rgba(59,130,246,0.2), rgba(99,102,241,0.07))"
        />
        <FloatingShape
          style={{ bottom: '15%', left: -30 }}
          delay={0.7}
          rotate={15}
          width={300}
          height={80}
          gradient="linear-gradient(135deg, rgba(168,85,247,0.18), rgba(59,130,246,0.07))"
        />
        <div
          style={{
            position: 'absolute',
            top: '30%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: 800,
            height: 800,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </div>

      <div className="certs-page-content">
        {/* Header */}
        <motion.div
          className="certs-header"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.23, 0.86, 0.39, 0.96] }}
        >
          <div className="certs-back">
            <LiquidMetalButton
              label="← Back to Portfolio"
              onClick={() => navigate('/')}
            />
          </div>

          <motion.p className="section-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            Certifications
          </motion.p>
          <h1 className="certs-title">Courses &amp; Credentials</h1>
          <p className="certs-subtitle">
            Click any certificate card to view the official document directly.
          </p>

          {/* Simple Stats Bar */}
          <div className="certs-stats-bar">
            <div className="stat-pill">
              <span className="stat-num">{certificates.length}</span> Certifications
            </div>
            <div className="stat-pill">
              <span className="stat-num">{categories.length - 1}</span> Specializations
            </div>
          </div>
        </motion.div>

        {/* Toolbar & Category Filters */}
        <div className="certs-toolbar">
          <div className="certs-search-wrap">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="certs-search-input"
              placeholder="Search certificates by skill, title, or issuer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
              >
                ✕
              </button>
            )}
          </div>

          <div className="certs-category-tabs">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid */}
        {filteredCertificates.length > 0 ? (
          <motion.div className="certs-grid" layout>
            <AnimatePresence mode="popLayout">
              {filteredCertificates.map((cert, i) => (
                <CertCard
                  key={cert.id}
                  cert={cert}
                  index={i}
                  onClick={() => setActiveModalCert(cert)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="certs-empty-state">
            <span className="empty-icon">🔍</span>
            <h3>No certificates found matching your search</h3>
            <p>Try searching for another keyword or select "All".</p>
            <button
              type="button"
              className="reset-filters-btn"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
            >
              Reset Search
            </button>
          </div>
        )}
      </div>

      {/* Direct Interactive Viewer Modal */}
      <AnimatePresence>
        {activeModalCert && (
          <div className="cert-modal-backdrop" onClick={() => setActiveModalCert(null)}>
            <motion.div
              className="cert-modal-container"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ duration: 0.25, ease: [0.23, 0.86, 0.39, 0.96] }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="cert-modal-header">
                <div className="cert-modal-title-wrap">
                  <div
                    className="cert-modal-icon-box"
                    style={{
                      background: activeModalCert.color + '22',
                      borderColor: activeModalCert.color + '66',
                    }}
                  >
                    {activeModalCert.icon}
                  </div>
                  <div>
                    <h3 className="cert-modal-title">{activeModalCert.title}</h3>
                    <p className="cert-modal-subtitle">
                      Issued by <strong>{activeModalCert.issuer}</strong> • Category:{' '}
                      <span style={{ color: activeModalCert.color, fontWeight: 600 }}>
                        {activeModalCert.category}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="cert-modal-close"
                  onClick={() => setActiveModalCert(null)}
                  title="Close (Esc)"
                >
                  ✕
                </button>
              </div>

              {/* Document/Image Viewer */}
              <div className="cert-modal-viewer">
                {activeModalCert.type === 'pdf' ? (
                  <div className="pdf-iframe-container">
                    <iframe
                      src={`${activeModalCert.filePath}#toolbar=1&navpanes=0&view=FitH`}
                      title={activeModalCert.title}
                      className="pdf-iframe"
                    />
                  </div>
                ) : (
                  <div className="img-preview-container">
                    <img
                      src={activeModalCert.filePath}
                      alt={activeModalCert.title}
                      className="img-preview"
                    />
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="cert-modal-footer">
                <div className="cert-modal-nav">
                  <button
                    type="button"
                    className="modal-nav-btn"
                    onClick={handlePrevModal}
                    title="Previous (← Left Arrow)"
                  >
                    ← Previous
                  </button>
                  <span className="modal-nav-counter">
                    {filteredCertificates.findIndex((c) => c.id === activeModalCert.id) + 1} of{' '}
                    {filteredCertificates.length}
                  </span>
                  <button
                    type="button"
                    className="modal-nav-btn"
                    onClick={handleNextModal}
                    title="Next (Right Arrow →)"
                  >
                    Next →
                  </button>
                </div>

                <div className="cert-modal-actions">
                  <a
                    href={activeModalCert.filePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="modal-action-btn primary"
                  >
                    Open in New Tab ↗
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
