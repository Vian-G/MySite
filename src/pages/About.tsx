import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';
import portrait from '@/assets/portrait.svg';
import { FactList } from '@/components/layout/FactList';
import { PageIntro } from '@/components/layout/PageIntro';
import { Tread } from '@/components/Tread';
import { ResumeAction } from '@/components/ui/ResumeAction';
import { EMAIL } from '@/config/contact';
import { projects, shortTitle } from '@/config/projects';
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

const principles = [
  { title: 'Learn the whole system first', slug: 'emit-lab', example: 'On the UR10e project, I mapped the motion capture pipeline before writing the URScript interface.' },
  { title: 'Measure before tuning', slug: 'moon-miners', example: 'On Moon Miners, I benchmarked Nav2 costmap settings against the rover’s track geometry before changing them.' },
  { title: 'Design around the neighbors', slug: 'moon-ranger', example: 'For MoonRanger, I redesigned the stereo camera shroud to fit the rover assembly while preserving sensor visibility and mounting clearance.' },
];

function ProjectLinks({ slugs }: { slugs: readonly string[] }) {
  return (
    <p className="site-inline-links">
      {projects.filter(({ slug }) => slugs.includes(slug)).map((project) => (
        <Link key={project.slug} className="site-text-link" href={project.href}>{shortTitle(project)} <ArrowRight size={16} aria-hidden="true" /></Link>
      ))}
    </p>
  );
}

export default function About() {
  useSEO('/about');

  return (
    <div className="site-stack">
      <PageIntro
        picture={<img src={portrait} alt="Illustrated portrait of Vian Garg" width={1265} height={1589} decoding="async" />}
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
          <ul className="site-list">
            {principles.map(({ title, example, slug }) => (
              <li className="site-skill-row" key={title}>
                <h3 className="site-entry-title">{title}</h3>
                <p className="site-copy">{example}</p>
                <ProjectLinks slugs={[slug]} />
              </li>
            ))}
          </ul>
        </div>
        <FactList items={background} />
      </section>

      <Tread />

      <section className="site-section site-split" aria-labelledby="about-skills-title">
        <h2 id="about-skills-title" className="site-heading">Skills</h2>
        <ul className="site-list">
          {skills.map(({ label, title, description, projects: slugs }) => (
            <li className="site-skill-row" key={label}>
              <p className="site-kicker">{label}</p>
              <h3 className="site-entry-title">{title}</h3>
              <p className="site-copy">{description}</p>
              <ProjectLinks slugs={slugs} />
            </li>
          ))}
        </ul>
      </section>

      <section className="site-night site-split" aria-labelledby="availability-title">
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
