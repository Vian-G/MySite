import { ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { FactList } from '@/components/layout/FactList';
import { PageIntro } from '@/components/layout/PageIntro';
import { useSEO } from '@/hooks/use-seo';

const education = [
  { label: 'Degree', value: 'B.S. Electrical and Computer Engineering' },
  { label: 'Minor', value: 'Robotics' },
  { label: 'Expected graduation', value: 'May 2029' },
  { label: 'GPA', value: '4.0 / 4.0' },
  { label: 'Honors', value: 'Dean’s List, Fall 2025 and Spring 2026' },
];

const coursework = [
  {
    term: 'Spring 2027 · Registered',
    courses: [
      ['16-350', 'Planning Techniques for Robotics'],
      ['16-377', 'Automated Musical Instruments'],
      ['18-240', 'Structure and Design of Digital Systems'],
      ['18-448', 'Cyber-Physical System Design'],
      ['36-226', 'Introduction to Statistical Inference'],
      ['39-210', 'Experiential Learning I'],
    ],
  },
  {
    term: 'Fall 2026 · Completed',
    courses: [
      ['18-213', 'Introduction to Computer Systems'],
      ['18-220', 'Electronic Devices and Analog Circuits'],
      ['18-290', 'Signals and Systems'],
      ['18-200', 'ECE Sophomore Seminar'],
      ['82-293', 'Russian Cinema: From the Bolshevik Revolution to Putin’s Russia'],
    ],
  },
  {
    term: 'First year · Selected courses',
    courses: [
      ['15-122', 'Principles of Imperative Computation'],
      ['18-100', 'Introduction to Electrical and Computer Engineering'],
      ['21-127', 'Concepts of Mathematics'],
      ['21-254', 'Linear Algebra and Vector Calculus for Engineers'],
      ['21-260', 'Differential Equations'],
      ['24-101', 'Fundamentals of Mechanical Engineering'],
    ],
  },
];

export default function Academics() {
  useSEO('Academics | Vian Garg', 'Vian Garg is pursuing a B.S. in Electrical and Computer Engineering with a Robotics minor at Carnegie Mellon University.');

  return (
    <div className="site-stack">
      <PageIntro
        title="Academic Record"
        eyebrow={<p className="site-kicker">Carnegie Mellon University</p>}
        description="Electrical and Computer Engineering with a Robotics minor. Pittsburgh, Pennsylvania."
      />

      <section className="site-section site-split" aria-label="Education and coursework">
        <div className="site-prose">
          <h2 className="site-heading">Education</h2>
          <FactList items={education} />
          <p className="site-copy">Somehow, I still have a 4.0. I’m taking Statistical Inference next semester to find out what the odds were.</p>
          <p className="site-copy">This fall I studied how circuits handle signals and how computers run code. Next semester I’ll be studying how robots plan their movements and how to make musical instruments play themselves.</p>
          <div className="site-actions">
            <Link href="/projects" className="site-button">See my work <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/resume" className="site-text-link">View résumé <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>

        <div className="site-prose">
          <h2 className="site-heading">Coursework</h2>
          {coursework.map(({ term, courses }) => (
            <section className="site-prose" key={term}>
              <h3 className="site-kicker">{term}</h3>
              <ul className="site-list">
                {courses.map(([code, title]) => (
                  <li className="course-row" key={code}>
                    <span className="site-kicker">{code}</span>
                    <span className="font-semibold">{title}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
