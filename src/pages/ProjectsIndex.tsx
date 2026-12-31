import { ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { PageIntro } from '@/components/layout/PageIntro';
import { projects, type Project } from '@/config/projects';
import { useSEO } from '@/hooks/use-seo';

function ArchiveEntry({ project, lead, first }: { project: Project; lead: boolean; first: boolean }) {
  return (
    <article className="archive-entry">
      {project.photo && (
        <figure className="site-figure archive-media">
          <img
            {...project.photo}
            alt={project.imageAlt ?? `Project image for ${project.title}`}
            sizes={lead ? '(min-width: 700px) 50vw, calc(100vw - 40px)' : '(min-width: 700px) 50vw, 30vw'}
            loading={first ? 'eager' : 'lazy'}
            decoding="async"
          />
        </figure>
      )}
      <div className="archive-copy">
        <p className="site-kicker">{project.type ?? project.role}</p>
        <h2 className="site-entry-title"><Link href={project.href}>{project.title}</Link></h2>
        {project.contribution && <p className="site-copy">{project.contribution}</p>}
        <p className="archive-result">{project.result}</p>
        <Link className="site-text-link" href={project.href} aria-label={`Read case study: ${project.title}`}>
          Read the case study <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <details className="site-disclosure">
          <summary>Tools and key outcomes</summary>
          <div className="site-prose site-copy">
            {/* Featured entries already say this above. */}
            {!lead && <p>{project.summary}</p>}
            <p>{project.tools}</p>
            <ul className="site-bullets">
              {project.facts.map((fact) => <li key={fact}>{fact}</li>)}
            </ul>
          </div>
        </details>
      </div>
    </article>
  );
}

export default function ProjectsIndex() {
  useSEO('/projects');
  return (
    <div className="site-stack archive">
      <PageIntro title="Engineering work" description="Case studies in robotics, industrial automation, fabrication, and simulation." />
      <ul className="archive-list" aria-label="Project archive">
        {projects.map((project, index) => (
          <li key={project.id} className={project.featured ? 'archive-lead' : undefined}>
            <ArchiveEntry project={project} lead={Boolean(project.featured)} first={index === 0} />
          </li>
        ))}
      </ul>
    </div>
  );
}
