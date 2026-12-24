const jobs = [
  {
    company: 'Infosys Springboard',
    role: 'Java Developer Intern',
    period: 'Nov 2025 – Jan 2026',
    logo: 'Infosys_Springboard',
    description:
      'Built Spring Boot APIs for ride allocation, user accounts and real-time availability. I designed the MySQL schema, optimized queries and wrote unit tests for booking workflows.',
  },
  {
    company: 'IBM Edunet Foundation',
    role: 'Frontend Developer Intern',
    period: 'Jul – Sep 2025',
    logo: 'Edunet',
    description:
      'Built reusable React and TypeScript components, connected them to REST APIs and added unit tests. Optimizing how components rendered cut page load time by about 20%.',
  },
];
export function Experience() {
  return (
    <section className="wrap chapter" id="experience">
      <div className="reveal">
        <p className="label">Experience</p>
        <h2>
          Where I’ve worked<span>.</span>
        </h2>
      </div>
      {jobs.map((job) => (
        <article key={job.company} className="entry reveal">
          <img src={'/assets/' + job.logo + '.png'} alt="" loading="lazy" width="78" height="78" />
          <div>
            <h3>{job.role}</h3>
            <strong>{job.company}</strong>
            <p className="copy">{job.description}</p>
          </div>
          <span>{job.period}</span>
        </article>
      ))}
    </section>
  );
}
