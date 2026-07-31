import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

const experiences = [
  {
    role: "Frontend Developer Intern",
    company: "IBM Edunet Foundation",
    period: "Jul 2025 – Sep 2025",
    logo: "/assets/Edunet.png",
    color: "#3b82f6",
    points: [
      "Built reusable React & TypeScript components for responsive web applications, driving UI consistency across product modules.",
      "Integrated frontend modules with REST APIs, enabling seamless client–backend communication.",
      "Wrote unit tests for React components, expanding test coverage and catching regressions early.",
      "Collaborated using Git-based workflows for version control and source code management.",
      "Optimised rendering behaviour, reducing page load time by approximately 20%.",
    ],
  },
  {
    role: "Java Developer Intern",
    company: "Infosys Springboard",
    period: "Nov 2025 – Jan 2026",
    logo: "/assets/Infosys_Springboard.png",
    color: "#8b5cf6",
    points: [
      "Built backend services with Spring Boot and MySQL, applying OOP principles and layered architecture.",
      "Developed RESTful APIs for ride allocation, user management, and real-time availability — functionally similar to ASP.NET Core microservices.",
      "Wrote unit tests and validated business workflows to improve reliability and maintainability.",
      "Designed normalised relational database schemas and optimised SQL queries for efficient data retrieval.",
      "Applied Controller-Service-Repository patterns to improve scalability and long-term code maintainability.",
    ],
  },
];

function ExperienceCard({
  exp,
  index,
}: {
  exp: (typeof experiences)[0];
  index: number;
}) {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.15 });

  return (
    <motion.div
      ref={ref}
      className="experience-card"
      initial={{ opacity: 0, x: index % 2 === 0 ? -60 : 60 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.7, ease: [0.23, 0.86, 0.39, 0.96] }}
      
    >
      {/* Accent bar */}
      <div className="experience-accent" />

      <div className="experience-card-inner">
        <div className="experience-header">
          <div className="experience-logo-wrap" style={{ borderColor: exp.color + "44" }}>
            <img src={exp.logo} alt={exp.company} className="experience-logo-img" />
          </div>
          <div>
            <h3 className="experience-role">{exp.role}</h3>
            <p className="experience-company">{exp.company}</p>
          </div>
          <span className="experience-period">{exp.period}</span>
        </div>

        <ul className="experience-points">
          {exp.points.map((pt, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: 20 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
            >
              <span className="exp-bullet" style={{ background: exp.color }} />
              {pt}
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

export function Experience() {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section className="experience-section" id="experience">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
      >
        <p className="section-eyebrow">Experience</p>
        <h2 className="section-title">Work Experience</h2>
      </motion.div>

      <div className="experience-timeline">
        {experiences.map((exp, i) => (
          <ExperienceCard key={exp.company} exp={exp} index={i} />
        ))}
      </div>
    </section>
  );
}
