import { glassLight } from '../ui/glass-light';
import { useState } from 'react';
import {
  ArrowUpRight,
  Braces,
  CodeXml,
  Database,
  Layers,
  Cloud,
  FlaskConical,
  Network,
  Server,
  Monitor,
} from 'lucide-react';
import { github } from './Footer';

const groups = [
  { icon: Braces, title: 'Languages', list: ['Java', 'Python', 'SQL', 'JavaScript', 'TypeScript', 'C'] },
  { icon: Monitor, title: 'Frontend', list: ['React', 'HTML', 'CSS', 'Responsive design'] },
  {
    icon: Server,
    title: 'Backend',
    list: [
      'Spring Boot',
      'Spring Data JPA',
      'Django REST Framework',
      'REST APIs',
      'ASP.NET Core (learning)',
    ],
  },
  { icon: Database, title: 'Databases', list: ['MySQL', 'Firebase'] },
  {
    icon: Cloud,
    title: 'Cloud & tools',
    list: ['Docker', 'Git', 'GitHub', 'Command line', 'AWS EC2, S3 & Lambda (learning)'],
  },
  {
    icon: FlaskConical,
    title: 'Testing',
    list: ['Unit tests', 'Integration tests', 'Jest (basic)', 'Postman', 'API testing', 'Debugging'],
  },
  {
    icon: Network,
    title: 'Foundations',
    list: [
      'Data structures & algorithms',
      'OOP',
      'DBMS',
      'Computer networks',
      'Microservices',
      'System design',
    ],
  },
];
export function About() {
  return (
    <section className="wrap chapter split reveal" id="about">
      <div>
        <p className="label">About me</p>
        <h2>
          Beyond the code<span>.</span>
        </h2>
        <p className="copy">
          I’m Eshwar, an Information Science and Engineering student at RV Institute of Technology and
          Management.
        </p>
        <p className="copy">
          My internships took me from building React components at IBM Edunet Foundation to writing ride
          allocation APIs at Infosys Springboard. I enjoy working on both sides of a request, especially
          when a small change in a database query makes the whole app feel faster.
        </p>
        <a className="link" href={github} target="_blank" rel="noreferrer">
          Explore my GitHub <ArrowUpRight />
        </a>
      </div>
      <div className="stack" aria-hidden="true" {...glassLight}>
        <div className="stack-axis">
          {[Database, Layers, CodeXml].map((Icon, i) => (
            <div key={i} style={{ '--level': i } as React.CSSProperties}>
              <Icon />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Skills() {
  const [index, setIndex] = useState(0);
  const { icon: Icon, title, list } = groups[index];
  return (
    <section id="skills" className="wrap chapter reveal">
      <p className="label">Skills</p>
      <h2>
        My toolkit<span>.</span>
      </h2>
      <div className="toolkit glass" {...glassLight}>
        <div className="switches">
          {groups.map(({ icon: Symbol, title }, i) => (
            <button type="button" key={title} aria-pressed={i === index} onClick={() => setIndex(i)}>
              <Symbol size={19} />
              {title}
            </button>
          ))}
        </div>
        <div key={title} className="tools" aria-live="polite">
          <h3>
            <span className="tool-art" aria-hidden="true">
              <span className="cube">
                <span>
                  <Icon strokeWidth={1.65} />
                </span>
                <span />
                <span />
                <span />
                <span />
                <span />
              </span>
            </span>
            {title}
          </h3>
          <div className="tags">
            {list.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
