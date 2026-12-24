import { glassLight } from '../ui/glass-light';
const education = [
  [
    '2023 – 2027',
    'B.E. in Information Science and Engineering',
    'RV Institute of Technology and Management',
    '8.54 / 10 GPA',
    'rvitm_Logo',
  ],
  ['2021 – 2023', 'Pre-University Education', 'Sri Vidyaniketan PU College', '87%', 'svn'],
  ['2020 – 2021', 'Class X (ICSE)', 'RVSR Central School', '80.33%', 'rvsr'],
];
export function Education() {
  return (
    <section id="education" className="wrap chapter">
      <div className="reveal">
        <p className="label">Education</p>
        <h2>
          Academic background<span>.</span>
        </h2>
      </div>
      <div className="schools">
        {education.map(([date, degree, school, score, logo]) => (
          <div key={date} className="reveal">
            <article className="glass" {...glassLight}>
              <img
                src={`/assets/${logo}.webp`}
                alt={`${school} logo`}
                width="68"
                height="68"
                loading="lazy"
              />
              <span>{date}</span>
              <h3>{degree}</h3>
              <p>{school}</p>
              <strong>{score}</strong>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
