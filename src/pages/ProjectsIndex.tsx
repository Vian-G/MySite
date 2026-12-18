import { ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { PageIntro } from '@/components/layout/PageIntro';
import { projects } from '@/config/projects';
import { useSEO } from '@/hooks/use-seo';

export default function ProjectsIndex() {
  useSEO('Engineering Work | Vian Garg', 'Projects spanning rover systems, industrial automation, perception workflows, and interactive development.');

  return (
    <div className="site-stack">
      <PageIntro
        title="Engineering work"
        eyebrow={<p className="site-kicker">Project archive</p>}
        description="Case studies in robotics, industrial automation, fabrication, and simulation."
      />
      <ul className="site-list" aria-label="Project archive">
        {projects.map((project) => {
          const preview = project.photo && {
            ...project.photo,
            alt: project.imageAlt ?? `Project image for ${project.title}`,
          };
          return (
            <li key={project.slug}>
              <article className="archive-entry">
                <div className="archive-copy">
                  <p className="site-kicker">{project.type ?? project.role}</p>
                  <h2 className="site-entry-title"><Link href={project.href}>{project.title}</Link></h2>
                  <p className="site-copy">{project.summary}</p>
                  <p className="site-note">{project.result}</p>
                  <Link className="site-text-link" href={project.href} aria-label={`Read case study: ${project.title}`}>
                    Read the case study <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <details className="site-disclosure">
                    <summary>Tools and key outcomes</summary>
                    <div className="site-prose site-copy">
                      <p>{project.tools}</p>
                      <ul className="site-bullets">
                        {project.facts.map((fact) => <li key={fact}>{fact}</li>)}
                      </ul>
                    </div>
                  </details>
                </div>
                {preview && (
                  <figure className="site-figure archive-media">
                    <img
                      {...preview}
                      style={project.slug === 'halcon' ? { aspectRatio: '16 / 9' } : undefined}
                      sizes="(min-width: 700px) 40vw, calc(100vw - 40px)"
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                )}
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
