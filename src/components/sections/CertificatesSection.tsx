import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { certificates, Certificate } from '@/data/certificates';

export function CertificatesSection() {
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  // Pick 6 featured certificates for the main page
  const featuredIds = [
    'aws-certified-2022',
    'gen-ai-google-cloud',
    'infosys-internship',
    'hackerrank-java',
    'dsa-java',
    'paper-publication',
  ];
  const featuredCertificates = certificates.filter((c) => featuredIds.includes(c.id));

  const handleNext = () => {
    if (!selectedCert) return;
    const currentIndex = certificates.findIndex((c) => c.id === selectedCert.id);
    const nextIndex = (currentIndex + 1) % certificates.length;
    setSelectedCert(certificates[nextIndex]);
  };

  const handlePrev = () => {
    if (!selectedCert) return;
    const currentIndex = certificates.findIndex((c) => c.id === selectedCert.id);
    const prevIndex = (currentIndex - 1 + certificates.length) % certificates.length;
    setSelectedCert(certificates[prevIndex]);
  };

  return (
    <section className="certificates-section" id="certifications">
      <div className="section-header-container">
        <p className="skills-eyebrow">Credentials &amp; Recognition</p>
        <h2 className="skills-title">Certifications &amp; Achievements</h2>
        <p className="section-description">
          Click any card below to view the official certificate document.
        </p>
      </div>

      <div className="featured-certs-grid">
        {featuredCertificates.map((cert, index) => (
          <motion.div
            key={cert.id}
            className="home-cert-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.07, duration: 0.45 }}
            onClick={() => setSelectedCert(cert)}
          >
            <div className="home-cert-header">
              <div
                className="home-cert-icon"
                style={{ background: cert.color + '22', color: cert.color, borderColor: cert.color + '44' }}
              >
                {cert.icon}
              </div>
              <span className="home-cert-category" style={{ color: cert.color }}>
                {cert.category}
              </span>
            </div>

            <h3 className="home-cert-title">{cert.title}</h3>
            <p className="home-cert-issuer">{cert.issuer}</p>

            <div className="home-cert-footer">
              <span className="home-cert-date">📅 {cert.date}</span>
              <span className="home-cert-hint" style={{ color: cert.color }}>
                Click to view ↗
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="certs-action-banner">
        <div className="certs-banner-text">
          <h3>View All {certificates.length} Certifications</h3>
          <p>Explore full credentials across cloud, AI, databases, backend, and computer science.</p>
        </div>
        <Link to="/certifications" className="certs-banner-btn">
          Explore All {certificates.length} Credentials →
        </Link>
      </div>

      {/* Direct Interactive Modal Viewer */}
      <AnimatePresence>
        {selectedCert && (
          <div className="cert-modal-backdrop" onClick={() => setSelectedCert(null)}>
            <motion.div
              className="cert-modal-container"
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.25, ease: [0.23, 0.86, 0.39, 0.96] }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="cert-modal-header">
                <div className="cert-modal-title-wrap">
                  <span className="cert-modal-icon">{selectedCert.icon}</span>
                  <div>
                    <h3 className="cert-modal-title">{selectedCert.title}</h3>
                    <p className="cert-modal-subtitle">
                      {selectedCert.issuer} • <span style={{ color: selectedCert.color }}>{selectedCert.category}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="cert-modal-close"
                  onClick={() => setSelectedCert(null)}
                  aria-label="Close viewer"
                >
                  ✕
                </button>
              </div>

              {/* Document/Image Viewer */}
              <div className="cert-modal-viewer">
                {selectedCert.type === 'pdf' ? (
                  <div className="pdf-iframe-container">
                    <iframe
                      src={`${selectedCert.filePath}#toolbar=1&navpanes=0&view=FitH`}
                      title={selectedCert.title}
                      className="pdf-iframe"
                    />
                  </div>
                ) : (
                  <div className="img-preview-container">
                    <img
                      src={selectedCert.filePath}
                      alt={selectedCert.title}
                      className="img-preview"
                    />
                  </div>
                )}
              </div>

              {/* Modal Footer Controls */}
              <div className="cert-modal-footer">
                <div className="cert-modal-nav">
                  <button type="button" className="modal-nav-btn" onClick={handlePrev}>
                    ← Previous
                  </button>
                  <button type="button" className="modal-nav-btn" onClick={handleNext}>
                    Next →
                  </button>
                </div>
                <div className="cert-modal-actions">
                  <a
                    href={selectedCert.filePath}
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
    </section>
  );
}
