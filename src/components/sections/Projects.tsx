import { glassLight } from '../ui/glass-light';
import { useRef, useState } from 'react';
import {
  ArrowUpRight,
  X,
  LockKeyhole,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Utensils,
  MessageSquareText,
  Wallet,
  ChartNoAxesColumnIncreasing,
} from 'lucide-react';
import { github } from './Footer';

const projects = [
  {
    name: 'Financial Tracking System',
    screen: 'finance',
    icon: Wallet,
    tone: 215,
    tech: ['Spring Boot', 'React', 'MySQL'],
    repo: '',
    summary: 'A financial dashboard with role-based access to accounts and transactions.',
    detail:
      'I used Spring Security and JWTs to control access to financial data. The API validates records, handles exceptions and has unit and integration tests. Query optimizations improved performance by 20%.',
  },
  {
    name: 'Carpooling Platform',
    screen: 'map',
    icon: MapPin,
    tone: 167,
    tech: ['Java', 'Spring Boot', 'MySQL'],
    repo: 'Car_Pooling_Platform',
    summary:
      'A ride-sharing service that matches riders along a route and checks availability in real time.',
    detail:
      'I separated route matching, user management and booking into controller, service and repository layers. A normalized MySQL database keeps trip and rider data connected.',
  },
  {
    name: 'Smart Competency Diagnostic System',
    screen: 'assessment',
    icon: ChartNoAxesColumnIncreasing,
    tone: 258,
    tech: ['React', 'Django', 'Firebase'],
    repo: 'Smart-Competency-Checker',
    summary: 'An assessment tool that turns candidate scores into live performance dashboards.',
    detail:
      'A React interface displays machine learning scores and analytics from Django REST APIs. I split the platform into modules so new assessments can be added independently.',
  },
  {
    name: 'Intrusion Detection in IoT using ML',
    screen: 'network',
    icon: ShieldCheck,
    tone: 192,
    tech: ['Python', 'scikit-learn'],
    repo: 'Intrusion_Detection_In_IOT_Devices',
    summary: 'An anomaly detector that flags unusual network activity across connected devices.',
    detail:
      'I prepared network traffic data, engineered features and tested detection models on simulated traffic. Comparing precision, recall and F1 scores helped identify false positives.',
  },
  {
    name: 'Blockchain RAG Chatbot',
    screen: 'chat',
    icon: MessageSquareText,
    tone: 233,
    tech: ['Flask', 'Ollama', 'RAG'],
    repo: '',
    summary: 'A local chatbot that retrieves blockchain references before answering a question.',
    detail:
      'I built a modular Python API around Llama 3 and Ollama. It supports Markdown responses and handles investment-related questions separately. I also resolved port and cross-origin conflicts during local deployment.',
  },
  {
    name: 'Restaurant Management System',
    screen: 'restaurant',
    icon: Utensils,
    tone: 29,
    tech: ['PHP', 'MySQL', 'HTML', 'CSS'],
    repo: 'Restaurant_Management_System',
    summary: 'A shared workspace for reservations, order tracking and billing.',
    detail:
      'I developed separate customer and admin views connected to a PHP and MySQL backend. Tuning the SQL queries cut average page load time by 20%.',
  },
];

const illustrations: Record<string, React.ReactNode> = {
  map: (
    <>
      <path
        strokeWidth="5"
        opacity=".24"
        d="M-5 33L164 9M-5 70L143 43L168 55M14 0L33 80M66 0L72 31L58 85M123 0L90 80M0 9L99 75"
      />
      <path strokeWidth="4" d="M21 54L19 39L77 30L96 9L124 19" />
      <circle cx="21" cy="54" r="6" fill="white" />
      <circle cx="124" cy="19" r="5" fill="white" />
    </>
  ),
  assessment: (
    <>
      <path opacity=".6" d="M44 4L76 22V56L44 74L12 56V22ZM44 4V74M12 22L76 56M12 56L76 22" />
      <path fill="currentColor" fillOpacity=".4" d="M44 11L62 29L72 54L44 55L20 52L30 31Z" />
      <path d="M94 13H145M94 27H132M94 41H141M94 55H117" strokeWidth="5" />
    </>
  ),
  network: (
    <>
      <path
        d="M11 25L45 10L65 37L11 25L28 67L65 37L84 69L28 67M45 10L115 8L65 37L138 40L115 8L84 69"
        opacity=".7"
      />
      {[
        [11, 25],
        [45, 10],
        [65, 37],
        [28, 67],
        [84, 69],
        [115, 8],
        [138, 40],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={x === 65 ? 10 : 5} fill="currentColor" />
      ))}
    </>
  ),
  chat: (
    <>
      <path fill="currentColor" fillOpacity=".4" d="M10 7H111V31H30L10 39ZM146 42H43V66H128L146 74Z" />
      <path stroke="white" strokeWidth="4" d="M23 19H79M55 54H116" />
    </>
  ),
  restaurant: (
    <>
      <circle cx="43" cy="39" r="33" fill="currentColor" fillOpacity=".24" />
      <circle cx="43" cy="39" r="25" />
      <path strokeWidth="4" d="M88 14V30Q94 36 100 30V14M94 14V62M113 62V14Q103 20 107 39H113" />
    </>
  ),
};
function ProjectArt({ project }: { project: (typeof projects)[number] }) {
  const Icon = project.icon;
  return (
    <div aria-hidden="true" className="art" style={{ '--h': project.tone } as React.CSSProperties}>
      <div className="mini-window">
        <div className="dots">
          <i />
          <i />
          <i />
        </div>
        {project.screen === 'finance' ? (
          <>
            <div className="graph">
              {[25, 42, 32, 51, 69, 49, 89, 73, 100].map((n) => (
                <i key={n} style={{ height: n + '%' }} />
              ))}
            </div>
            <div className="lines">
              <i />
              <i />
              <i />
              <i />
            </div>
          </>
        ) : (
          <svg
            className="illustration"
            viewBox="0 0 160 80"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
          >
            {illustrations[project.screen]}
          </svg>
        )}
      </div>
      <div className="tile">
        <Icon strokeWidth={1.4} />
      </div>
    </div>
  );
}
export function ProjectsSection() {
  const [selected, setSelected] = useState(projects[0]);
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <section className="wrap chapter" id="projects">
      <div className="reveal">
        <p className="label">Projects</p>
        <h2>
          Selected work<span>.</span>
        </h2>
      </div>
      <div className="works">
        {projects.map((project) => (
          <button
            key={project.name}
            className="project glass reveal"
            onClick={() => {
              setSelected(project);
              dialog.current?.showModal();
              dialog.current?.scrollTo({ top: 0 });
            }}
            {...glassLight}
          >
            <ProjectArt project={project} />
            <div className="project-copy">
              <h3>
                {project.name} <ArrowUpRight />
              </h3>
              <div className="tags">
                {project.tech.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="project-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article className="detail">
          <ProjectArt project={selected} />
          <button
            className="close glass circle"
            aria-label="Close project"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <div className="project-copy">
            <h3 id="project-title">{selected.name}</h3>
            <p className="copy">
              {selected.summary} {selected.detail}
            </p>
            {selected.repo ? (
              <a className="link" href={github + '/' + selected.repo} target="_blank" rel="noreferrer">
                View on GitHub <ExternalLink size={17} />
              </a>
            ) : (
              <span className="private">
                <LockKeyhole size={16} />
                Private repository
              </span>
            )}
          </div>
        </article>
      </dialog>
    </section>
  );
}
