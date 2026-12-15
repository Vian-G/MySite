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

const courses = [
  { code: '16-861', title: 'Mobile Robot Design (Space Robotics)', description: 'Terramechanics, navigation, sensing, and actuation for mobile platforms in unstructured environments.' },
  { code: '18-213', title: 'Computer Systems', description: 'Memory hierarchy, computer architecture, concurrency, and systems programming in C.' },
  { code: '18-290', title: 'Signals and Systems', description: 'Analysis of signals and systems, including frequency domain techniques and signal processing.' },
  { code: '15-122', title: 'Principles of Imperative Computation', description: 'Introduction to C, data structures, and algorithms.' },
  { code: '18-100', title: 'Introduction to Electrical and Computer Engineering', description: 'Computer architecture, communication protocols, and signal processing fundamentals.' },
  { code: '21-254', title: 'Linear Algebra and Vector Calculus for Engineers' },
  { code: '21-260', title: 'Differential Equations' },
  { code: '24-101', title: 'Fundamentals of Mechanical Engineering' },
  { code: '21-127', title: 'Concepts of Mathematics' },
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
          <p className="site-copy">My coursework connects signal processing and circuit theory with computer architecture, systems programming, and full-stack mobile robot design.</p>
          <p className="site-copy">Mechanical engineering and mathematics inform my work on controls and kinematics, while computer systems courses support the software that runs on embedded platforms.</p>
          <div className="site-actions">
            <Link href="/projects" className="site-button">See my work <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/resume" className="site-text-link">View résumé <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>

        <div className="site-prose">
          <h2 className="site-heading">Coursework</h2>
          <ul className="site-list">
            {courses.map(({ code, title, description }) => (
              <li className="course-row" key={code}>
                <span className="site-kicker">{code}</span>
                <div>
                  <h3>{title}</h3>
                  {description && <p className="site-note">{description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
