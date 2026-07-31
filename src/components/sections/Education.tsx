import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const education = [
  {
    degree: "B.E., Information Science and Engineering",
    institution: "RV Institute of Technology and Management",
    period: "2023 – 2027",
    score: "GPA: 8.54 / 10",
    logo: "/assets/rvitm_Logo.png",
    color: "#6366f1",
    level: "Undergraduate",
    invertLogo: true,
  },
  {
    degree: "Pre-University Education",
    institution: "Sri Vidyaniketan PU College",
    period: "2021 – 2023",
    score: "Percentage: 87%",
    logo: "/assets/svn.png",
    color: "#8b5cf6",
    level: "Class XII",
  },
  {
    degree: "10th Board (ICSE)",
    institution: "RVSR Central School",
    period: "2020 – 2021",
    score: "Percentage: 80.33%",
    logo: "/assets/rvsr.png",
    color: "#3b82f6",
    level: "Class X",
  },
];

function EduCard({
  edu,
  index,
  isLast,
}: {
  edu: (typeof education)[0];
  index: number;
  isLast: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      className="education-card"
      initial={{ opacity: 0, x: -50 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.15, ease: [0.23, 0.86, 0.39, 0.96] }}
    >
      {/* Timeline dot */}
      <div className="edu-timeline-track">
        <div
          className="edu-dot"
          style={{ background: edu.color, boxShadow: `0 0 18px ${edu.color}66` }}
        />
        {!isLast && <div className="edu-line" />}
      </div>

      <div className="education-card-body">
        <div className="edu-card-inner">
          <div className="edu-logo-wrap" style={{ borderColor: edu.color + "44" }}>
            <img
              src={edu.logo}
              alt={edu.institution}
              className={`edu-logo-img${edu.invertLogo ? " logo-inverted" : ""}`}
            />
          </div>
          <div className="edu-content">
            <span className="edu-level" style={{ color: edu.color }}>
              {edu.level}
            </span>
            <h3 className="edu-degree">{edu.degree}</h3>
            <p className="edu-institution">{edu.institution}</p>
            <div className="edu-meta">
              <span className="edu-period">{edu.period}</span>
              <span
                className="edu-score"
                style={{
                  color: edu.color,
                  borderColor: edu.color + "44",
                  background: edu.color + "15",
                }}
              >
                {edu.score}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Education() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section className="education-section" id="education">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
      >
        <p className="section-eyebrow">Education</p>
        <h2 className="section-title">Academic Background</h2>
      </motion.div>

      <div className="education-timeline">
        {education.map((edu, i) => (
          <EduCard key={edu.institution} edu={edu} index={i} isLast={i === education.length - 1} />
        ))}
      </div>
    </section>
  );
}
