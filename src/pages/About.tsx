import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';
import portrait from '@/assets/portrait.svg';
import { FactList } from '@/components/layout/FactList';
import { PageIntro } from '@/components/layout/PageIntro';
import { ResumeAction } from '@/components/ui/ResumeAction';
import { EMAIL } from '@/config/contact';
import { skills } from '@/config/skills';
import { useSEO } from '@/hooks/use-seo';

const background = [
  { label: 'School', value: 'Carnegie Mellon University' },
  { label: 'Degree', value: 'B.S. Electrical and Computer Engineering' },
  { label: 'Minor', value: 'Robotics' },
  { label: 'Year', value: 'Sophomore' },
  { label: 'Background', value: 'Dubai to Pittsburgh' },
];

const interests = [
  'Field robotics and autonomous vehicles',
  'Physical AI and manipulation',
  'Industrial automation and collaborative robots',
  'Embedded perception systems',
  'Aerospace and space robotics',
  'Hardware software codesign',
];

export default function About() {
  useSEO('About | Vian Garg', 'Vian Garg studies ECE and robotics at Carnegie Mellon and works across mechanical electrical interfaces, autonomous navigation, and industrial robotics.');

  return (
    <div className="site-stack">
      <PageIntro
        title="Vian Garg"
        eyebrow={<p className="site-kicker">About</p>}
        description="I study electrical and computer engineering and robotics at Carnegie Mellon, and build systems that have to work on real hardware."
      >
        <div className="site-actions">
          <ResumeAction mode="view">
            {(onClick) => (
              <button type="button" className="site-button" onClick={onClick}>
                View résumé <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            )}
          </ResumeAction>
          <a className="site-text-link" href={`mailto:${EMAIL}`}>Email me <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </PageIntro>

      <section className="site-section site-split" aria-labelledby="approach-title">
        <div className="site-prose">
          <h2 id="approach-title" className="site-heading">How I work</h2>
          <p className="site-copy">I like the places where mechanical systems meet electronics, sensor data feeds a control loop, and an operator works with an industrial robot.</p>
          <p className="site-copy">I try to understand the whole system before changing one part. On Moon Miners, I benchmarked Nav2 costmap settings against the rover’s track geometry before tuning them. On the UR10e project, I mapped the motion capture pipeline before writing the URScript interface.</p>
          <p className="site-copy">For MoonRanger, I redesigned the stereo camera shroud to fit the rover assembly while preserving sensor visibility and mounting clearance.</p>
          <FactList items={background} />
        </div>
        <figure className="site-figure about-portrait">
          <img src={portrait} alt="Illustrated portrait of Vian Garg" decoding="async" />
        </figure>
      </section>

      <section className="site-section site-split" aria-labelledby="about-skills-title">
        <h2 id="about-skills-title" className="site-heading">Skills</h2>
        <ul className="site-list">
          {skills.map(({ label, title, description }) => (
            <li className="site-skill-row" key={label}>
              <p className="site-kicker">{label}</p>
              <h3 className="site-entry-title">{title}</h3>
              <p className="site-copy">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="site-section site-split" aria-labelledby="availability-title">
        <div className="site-prose">
          <h2 id="availability-title" className="site-heading">What I’m looking for</h2>
          <p className="site-copy">I’m seeking summer internships and cooperative education placements in robotics, embedded systems, and controls.</p>
          <div className="site-actions">
            <Link href="/projects" className="site-button">See my work <ArrowRight size={16} aria-hidden="true" /></Link>
            <a className="site-text-link" href={`mailto:${EMAIL}`}>Get in touch <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <ul className="site-bullets site-copy">
          {interests.map((interest) => <li key={interest}>{interest}</li>)}
        </ul>
      </section>
    </div>
  );
}
