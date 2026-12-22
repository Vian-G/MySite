import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';
import { ResumeAction } from '@/components/ui/ResumeAction';
import { SkillGraph } from '@/components/ui/SkillGraph';
import { TrackHero } from '@/components/TrackHero';
import { EMAIL } from '@/config/contact';
import { roverFieldPhoto, spiritShellPhoto, weldingArcPhoto, weldingTelemetryPlot } from '@/config/featured-media';
import { projects } from '@/config/projects';
import { useSEO } from '@/hooks/use-seo';
import './Home.css';

const paths = Object.fromEntries(projects.map(({ slug, href }) => [slug, href]));
const selectedProjects = ['moon-ranger', 'flight-simulator', 'halcon', 'rethink-the-rink', 'first-global-uae']
  .flatMap((slug) => projects.filter((project) => project.slug === slug));

function CaseStudyLink({ slug, name }: { slug: string; name: string }) {
  return (
    <Link className="site-text-link" href={paths[slug]} aria-label={`Read the ${name} case study`}>
      Read the case study <ArrowRight size={17} aria-hidden="true" />
    </Link>
  );
}

function ProjectResult({ value, children }: { value: string; children: string }) {
  return (
    <dl className="home-result">
      <dt>{children}</dt>
      <dd>{value}</dd>
    </dl>
  );
}

export default function Home() {
  useSEO('Vian Garg | ECE + Robotics', 'Portfolio of Vian Garg, an ECE student with a Robotics minor working across robotics, automation, controls, autonomous systems, and embedded perception.');

  return (
    <div className="portfolio-home">
      <header className="home-intro">
        <div>
          <p className="site-kicker">Carnegie Mellon University · ECE + Robotics</p>
          <h1>Vian Garg</h1>
        </div>
        <div className="home-intro-copy">
          <p>I build and test robotic systems, from lunar rover tracks to industrial welding cells.</p>
          <div className="site-actions">
            <Link href="/projects" className="site-button">
              View projects <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <ResumeAction mode="view">
              {(openResume) => (
                <button type="button" className="site-text-link" onClick={openResume}>
                  Résumé <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              )}
            </ResumeAction>
          </div>
        </div>
      </header>

      <TrackHero />

      <section aria-label="Featured projects" className="home-featured">
        <article className="home-rover" aria-labelledby="home-rover-title">
          <figure className="home-figure home-rover-figure">
            <img
              {...roverFieldPhoto}
              fetchPriority="high"
            />
            <figcaption>Moon Miners excavation rover during an outdoor mobility test.</figcaption>
          </figure>
          <div className="home-rover-copy">
            <div>
              <p className="site-kicker">NASA Lunabotics</p>
              <h2 id="home-rover-title">Moon Miners</h2>
            </div>
            <div className="home-project-summary">
              <p>I designed and fabricated a metal track system and measured how the rover moved under load across 13 field trials.</p>
              <CaseStudyLink slug="moon-miners" name="Moon Miners" />
            </div>
            <ProjectResult value="1.55">Drawbar pull ratio on BP‑1 lunar simulant</ProjectResult>
          </div>
        </article>

        <article className="home-emit home-project-section" aria-labelledby="home-emit-title">
          <div className="home-project-copy">
            <p className="site-kicker">Industrial robotic welding</p>
            <h2 id="home-emit-title">EMIT Lab</h2>
            <p>I built software that turns detected weld paths into robot motion and records what the robot and welder do during an experiment.</p>
            <ProjectResult value="296">Offline tests for robot and welder control tooling</ProjectResult>
            <CaseStudyLink slug="emit-lab" name="EMIT Lab" />
          </div>
          <figure className="home-figure home-weld-photo">
            <img
              {...weldingArcPhoto}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Welding arc at the test piece, from lab footage.</figcaption>
          </figure>
          <figure className="home-figure home-weld-plot">
            <img
              {...weldingTelemetryPlot}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Recorded current, voltage, wire feed, and gas flow during a separate weld trial.</figcaption>
          </figure>
        </article>

        <article className="home-spirit home-project-section" aria-labelledby="home-spirit-title">
          <figure className="home-figure home-spirit-photo">
            <img
              {...spiritShellPhoto}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Carbon fiber shell in the SPIRIT workshop.</figcaption>
          </figure>
          <div className="home-project-copy">
            <p className="site-kicker">Composite fabrication · CMU Buggy</p>
            <h2 id="home-spirit-title">SPIRIT Buggy</h2>
            <p>I led the composite build, designed the steering assembly, and instrumented the team’s heating box to study warmup behavior.</p>
            <ProjectResult value="5 s">Faster team race time</ProjectResult>
            <CaseStudyLink slug="spirit-buggy" name="SPIRIT Buggy" />
          </div>
        </article>
      </section>

      <section className="home-more home-project-section" aria-labelledby="home-more-title">
        <h2 id="home-more-title">Selected work</h2>
        <ul>
          {selectedProjects.map((project) => (
            <li key={project.id}>
              <Link href={project.href}>
                <img src={project.photo?.src} srcSet={project.photo?.srcSet} sizes="96px" alt="" width={96} height={72} loading="lazy" decoding="async" />
                <span>
                  <strong>{project.title}</strong>
                  <span className="site-note">{project.result}</span>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-skills home-project-section" aria-labelledby="home-skills-title">
        <div>
          <h2 id="home-skills-title">Skill graph</h2>
          <p>Select a skill to see where I used it.</p>
        </div>
        <div className="home-skill-panel">
          <SkillGraph />
        </div>
      </section>

      <section className="home-about home-project-section" aria-labelledby="home-about-title">
        <div>
          <h2 id="home-about-title">About me</h2>
          <p>I’m looking for internships in robotics, embedded systems, controls, and hardware software integration.</p>
        </div>
        <div className="site-actions">
          <Link className="site-text-link" href="/about">More about me <ArrowRight size={17} aria-hidden="true" /></Link>
          <a className="site-text-link" href={`mailto:${EMAIL}`}>Get in touch <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </section>
    </div>
  );
}
