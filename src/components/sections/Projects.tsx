import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

interface Project {
  name: string;
  tech: string[];
  points: string[];
  github: string | null;
  icon: string;
}

const PROJECT_COLOR = "#0ea5a4";

const projects: Project[] = [
  {
    name: "Financial Tracking System",
    tech: ["Spring Boot", "React", "MySQL"],
    icon: "💰",
    github: null,
    points: [
      "Built secure financial management software with Spring Boot backend and React frontend.",
      "Implemented JWT authentication and role-based access control using Spring Security.",
      "Developed REST APIs, wrote unit & integration tests, and optimised database queries — improving performance by 20%.",
      "Implemented validation and exception handling to ensure data integrity and reliability.",
    ],
  },
  {
    name: "Carpooling Platform",
    tech: ["Java", "Spring Boot", "MySQL"],
    icon: "🚗",
    github: "https://github.com/Eshwar-Tamminidi/Car_Pooling_Platform",
    points: [
      "Developed a ride-sharing platform supporting ride booking, user management, and real-time availability via REST APIs.",
      "Designed route-based matching algorithms and normalised database schemas for efficient data access.",
      "Structured using Controller-Service-Repository architecture for scalability and maintainability.",
    ],
  },
  {
    name: "Smart Competency Diagnostic System",
    tech: ["React", "Django", "Firebase"],
    icon: "🤖",
    github: "https://github.com/Eshwar-Tamminidi/Smart-Competency-Checker",
    points: [
      "Developed an AI-powered candidate evaluation platform with React frontend and Django REST APIs.",
      "Built real-time dashboards for analytics and performance monitoring with ML-based scoring.",
      "Designed modular cloud-deployed architecture enabling future feature scalability.",
    ],
  },
  {
    name: "Intrusion Detection in IoT using ML",
    tech: ["Python", "scikit-learn", "Machine Learning"],
    icon: "🔐",
    github: "https://github.com/Eshwar-Tamminidi/Intrusion_Detection_In_IOT_Devices",
    points: [
      "Developed ML-based anomaly detection pipelines for IoT network security, evaluating models with precision, recall, and F1-score.",
      "Performed feature engineering, dataset preprocessing, and model evaluation to improve detection accuracy and reduce false-positive rates.",
      "Simulated real-world IoT attack patterns to identify security vulnerabilities under varied traffic conditions.",
    ],
  },
  {
    name: "Blockchain RAG Chatbot",
    tech: ["Python (Flask)", "Ollama", "RAG", "REST APIs"],
    icon: "⛓️",
    github: null,
    points: [
      "Conceptualised a Retrieval-Augmented Generation chatbot using Python and Ollama (Llama 3) for accurate blockchain query resolution.",
      "Implemented modular API architecture supporting Markdown responses with a safety protocol for investment-related prompts.",
      "Deployed locally, successfully mitigating cross-origin and port conflicts while refining prompt engineering for concise outputs.",
    ],
  },
  {
    name: "Restaurant Management System",
    tech: ["HTML", "CSS", "PHP", "MySQL"],
    icon: "🍽️",
    github: "https://github.com/Eshwar-Tamminidi/Restaurant_Management_System",
    points: [
      "Engineered a full-stack web platform for reservations, orders, and billing with a responsive PHP–MySQL backend.",
      "Fine-tuned SQL queries to boost database efficiency and reduce average load time by 20%.",
      "Developed specialised user and admin interfaces for order tracking and payment handling.",
    ],
  },
];

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <motion.div
      ref={ref}
      className="project-card"
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: (index % 3) * 0.1, ease: [0.23, 0.86, 0.39, 0.96] }}
      style={{ "--proj-color": PROJECT_COLOR } as React.CSSProperties}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
    >
      {/* Top accent */}
      <div className="project-accent" style={{ background: `linear-gradient(90deg, ${PROJECT_COLOR}, transparent)` }} />

      <div className="project-card-body">
        <div className="project-card-header">
          <span className="project-icon">{project.icon}</span>
          <div className="project-tech-stack">
            {project.tech.map((t) => (
              <span key={t} className="project-tech-badge" style={{ borderColor: PROJECT_COLOR + "55", color: PROJECT_COLOR }}>
                {t}
              </span>
            ))}
          </div>
        </div>

        <h3 className="project-name">{project.name}</h3>

        <ul className="project-points">
          {project.points.map((pt, i) => (
            <li key={i}>
              <span className="proj-bullet" style={{ background: PROJECT_COLOR }} />
              {pt}
            </li>
          ))}
        </ul>
      </div>

      <div className="project-card-footer">
        {project.github ? (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="project-github-btn"
            style={{ borderColor: PROJECT_COLOR + "66", color: PROJECT_COLOR }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12" />
            </svg>
            View on GitHub
          </a>
        ) : (
          <span className="project-no-link">Private Repository</span>
        )}
      </div>
    </motion.div>
  );
}

export function ProjectsSection() {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.05 });

  return (
    <section className="projects-section" id="projects">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
      >
        <p className="section-eyebrow">Projects</p>
        <h2 className="section-title">What I've Built</h2>
      </motion.div>

      <div className="projects-grid">
        {projects.map((project, i) => (
          <ProjectCard key={project.name} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}
