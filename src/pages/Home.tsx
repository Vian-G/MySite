import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';
import { ResumeAction } from '@/components/ui/ResumeAction';
import { SkillGraph } from '@/components/ui/SkillGraph';
import { RoverJourney } from '@/components/RoverJourney';
import { Tread } from '@/components/Tread';
import { Stat } from '@/components/ui/Stat';
import { WeldModel } from '@/components/ProjectModels';
import { roverFieldPhotoSmall, spiritBuggiesPhoto } from '@/config/featured-media';
import { projects, shortTitle } from '@/config/projects';
import { useSEO } from '@/hooks/use-seo';
import './Home.css';

const bySlug = Object.fromEntries(projects.map((project) => [project.slug, project]));
const selectedProjects = ['moon-ranger', 'rethink-the-rink', 'first-global-uae', 'skyryder', 'flight-simulator', 'halcon']
  .flatMap((slug) => projects.filter((project) => project.slug === slug));

function CaseStudyLink({ slug, name }: { slug: string; name: string }) {
  return (
    <Link className="site-text-link" href={bySlug[slug].href} aria-label={`Read the ${name} case study`}>
      Read the case study <ArrowRight size={17} aria-hidden="true" />
    </Link>
  );
}

function ChapterTitle({ number, id, kicker, children }: { number: string; id: string; kicker?: string; children: string }) {
  return (
    <header className="chapter-title">
      <p className="chapter-number" aria-hidden="true">{number}</p>
      <div>
        {kicker && <p className="site-kicker">{kicker}</p>}
        <h2 id={id}>{children}</h2>
      </div>
    </header>
  );
}

export default function Home() {
  useSEO('/');

  return (
    <div className="portfolio-home">
      <RoverJourney
        intro={(
          <>
            <p className="site-kicker page-eyebrow">Carnegie Mellon University · ECE + Robotics</p>
            <h1><span>Vian</span> <span>Garg</span></h1>
            <div className="page-copy">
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
          </>
        )}
        title={<ChapterTitle number="01" id="home-rover-title" kicker="NASA Lunabotics">Moon Miners</ChapterTitle>}
        titleId="home-rover-title"
      >
        <div className="home-chapter-copy">
          <p>This year’s rover drives on two printed tracks, each with its own motor. We followed the test platform with a Leica total station to see how it moves.</p>
          <Stat value="11" label="Test runs traced from 893 Leica observations" />
          <CaseStudyLink slug="moon-miners" name="Moon Miners" />
        </div>
        <div className="home-last-year">
          <figure className="home-figure">
            <img {...roverFieldPhotoSmall} loading="lazy" decoding="async" />
            <figcaption>Last year’s excavation rover on its metal tracks during an outdoor mobility test.</figcaption>
          </figure>
          <div>
            <h3 className="site-entry-title">Last year’s metal track</h3>
            <p>{bySlug['moon-miners'].contribution}</p>
            <Stat {...bySlug['moon-miners'].stat!} />
          </div>
        </div>
      </RoverJourney>

      <Tread />

      <section className="home-chapter site-night" aria-labelledby="home-emit-title">
        <ChapterTitle number="02" id="home-emit-title" kicker="Industrial robotic welding">EMIT Lab</ChapterTitle>
        <WeldModel />
        <div className="home-chapter-copy">
          <p>{bySlug['emit-lab'].contribution}</p>
          <Stat {...bySlug['emit-lab'].stat!} />
          <CaseStudyLink slug="emit-lab" name="EMIT Lab" />
        </div>
      </section>

      <section className="home-chapter" aria-labelledby="home-spirit-title">
        <ChapterTitle number="03" id="home-spirit-title" kicker="Composite fabrication · CMU Buggy">SPIRIT Buggy</ChapterTitle>
        <figure className="home-figure home-spirit-photo">
          <img {...spiritBuggiesPhoto} loading="lazy" decoding="async" />
          <figcaption>SPIRIT buggies at RaceDay 2026.</figcaption>
        </figure>
        <div className="home-chapter-copy">
          <p>{bySlug['spirit-buggy'].contribution}</p>
          <Stat {...bySlug['spirit-buggy'].stat!} />
          <CaseStudyLink slug="spirit-buggy" name="SPIRIT Buggy" />
        </div>
      </section>

      <Tread back />

      <section className="home-chapter home-more" aria-labelledby="home-more-title">
        <ChapterTitle number="04" id="home-more-title">Selected work</ChapterTitle>
        <ul>
          {selectedProjects.map((project) => (
            <li key={project.id}>
              <Link href={project.href}>
                <img src={project.photo?.src} srcSet={project.photo?.srcSet} sizes="(min-width: 1000px) 33vw, 50vw" alt="" width={640} height={480} loading="lazy" decoding="async" />
                <strong>{shortTitle(project)}</strong>
                <span className="site-note">{project.result}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="site-text-link" href="/projects">See all {projects.length} projects <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>

      <Tread />

      <section className="home-chapter home-skills" aria-labelledby="home-skills-title">
        <ChapterTitle number="05" id="home-skills-title">Skill graph</ChapterTitle>
        <p>Select a skill to see where I used it.</p>
        <div className="home-skill-panel">
          <SkillGraph />
        </div>
      </section>
    </div>
  );
}
