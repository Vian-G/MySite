import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';
import { FactList } from '@/components/layout/FactList';
import { PageIntro } from '@/components/layout/PageIntro';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import { getAdjacentProjects, projects } from '@/config/projects';
import { imageAttributes, type ImageSource } from '@/types/images';

export interface ProjectPhoto {
  src: ImageSource;
  caption?: string;
  altText?: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectMetadataEntry {
  key: string;
  value: string;
}

interface ProjectCover {
  image: { src: string; alt: string; width: number; height: number; srcSet?: string; sizes?: string };
  caption: string;
  layout?: 'tall' | 'arc';
}

interface ProjectLayoutProps {
  slug: string;
  title: string;
  subtitle: string;
  metadata: ProjectMetadataEntry[];
  brief: string;
  objective?: string;
  workedOn?: string[];
  approach: string[];
  challenges?: string[];
  cover?: ProjectCover;
  primaryFigure?: {
    content: ReactNode;
    label: string;
    caption: string;
  };
  /** An interactive model, shown full width between the introduction and the details. */
  model?: ReactNode;
  reinforced: string;
  slots?: ReactNode;
  photos?: ProjectPhoto[];
  links?: ProjectLink[];
}

export function ProjectLayout({
  slug,
  title,
  subtitle,
  metadata,
  brief,
  objective,
  workedOn,
  approach,
  challenges,
  cover,
  primaryFigure,
  model,
  reinforced,
  slots,
  photos = [],
  links = [],
}: ProjectLayoutProps) {
  const leadPhoto = cover ? undefined : photos[0];
  const gallery = cover ? photos : photos.slice(1);
  const splitCover = cover?.layout;
  const coverClass = splitCover ? `case-cover-${splitCover}` : 'case-cover-wide';
  const leadFigure = primaryFigure && (
    <TechnicalFigure label={primaryFigure.label} caption={primaryFigure.caption}>
      {primaryFigure.content}
    </TechnicalFigure>
  );

  return (
    <article className="site-stack">
      <div className="case-heading">
        <PageIntro
          title={title}
          eyebrow={
            <Link href="/projects" className="site-text-link">
              <ArrowLeft size={16} aria-hidden="true" /> All projects
            </Link>
          }
          description={subtitle}
        />

        <div className={splitCover ? 'site-split case-lead case-lead-split' : 'case-lead'}>
          {cover && (
            <figure className={`site-figure case-cover ${coverClass}`}>
              <img {...cover.image} fetchPriority="high" decoding="async" />
              <figcaption>{cover.caption}</figcaption>
            </figure>
          )}
          {leadPhoto && (
            <figure className="site-figure case-cover">
              <img
                {...imageAttributes(leadPhoto.src)}
                alt={leadPhoto.altText ?? leadPhoto.caption ?? title}
                decoding="async"
              />
              {leadPhoto.caption && <figcaption>{leadPhoto.caption}</figcaption>}
            </figure>
          )}
          {!splitCover && leadFigure}
          <section className="site-prose case-overview">
            <h2 className="site-heading">Overview</h2>
            <p className="site-copy">{brief}</p>
            {splitCover && leadFigure}
          </section>
        </div>
      </div>

      {model}

      <div className="site-section case-body">
        <div className="case-evidence">
          {objective && (
            <section>
              <h2 className="site-heading">Objective</h2>
              <p className="site-copy">{objective}</p>
            </section>
          )}
          {workedOn && workedOn.length > 0 && (
            <section>
              <h2 className="site-heading">What I built</h2>
              <ul className="site-bullets site-copy">
                {workedOn.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          )}
          {challenges && challenges.length > 0 && (
            <section>
              <h2 className="site-heading">Key challenges</h2>
              <ul className="site-bullets site-copy">
                {challenges.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          )}
          <section>
            <h2 className="site-heading">Results</h2>
            <p className="site-copy case-result">{reinforced}</p>
          </section>
          {slots && (
            <section>
              <h2 className="site-heading">Process and evidence</h2>
              <div className="case-evidence site-copy">{slots}</div>
            </section>
          )}
        </div>

        <aside className="case-aside" aria-label="Project details and resources">
          <section>
            <h2 className="site-entry-title">Project details</h2>
            <FactList items={metadata.filter(({ key }) => key !== 'TOOLS').map(({ key, value }) => ({
              label: key.charAt(0) + key.slice(1).toLowerCase(),
              value,
            }))} />
          </section>
          <section>
            <h2 className="site-entry-title">Tools and methods</h2>
            <p className="site-copy">{approach.join(', ')}</p>
          </section>
          {links.length > 0 && (
            <section>
              <h2 className="site-entry-title">Resources</h2>
              <ul className="site-list">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <a className="site-row-link" href={href} target="_blank" rel="noopener noreferrer">
                      {label} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      {gallery.length > 0 && (
        <section className="site-section site-prose" aria-label="Project gallery">
          <h2 className="site-heading">Gallery</h2>
          <div className="case-gallery">
            {gallery.map((photo, index) => (
              <TechnicalFigure
                key={photo.caption ?? index}
                src={photo.src}
                caption={photo.caption}
                altText={photo.altText ?? photo.caption ?? title}
              />
            ))}
          </div>
        </section>
      )}

      <ProjectNavigation slug={slug} />
    </article>
  );
}

export function ProjectNavigation({ slug }: { slug: string }) {
  const { prev, next } = getAdjacentProjects(slug);
  return (
    <>
      <nav aria-label="Adjacent projects" className="site-section case-next">
        <Link href={prev.href} data-testid="nav-prev">
          <span className="site-kicker"><ArrowLeft size={16} aria-hidden="true" /> Previous project</span>
          <strong>{prev.title}</strong>
        </Link>
        <Link href={next.href} data-testid="nav-next">
          <span className="site-kicker">Next project <ArrowRight size={16} aria-hidden="true" /></span>
          <strong>{next.title}</strong>
        </Link>
      </nav>
      <nav aria-label="Project navigation">
        <ul className="project-index-links">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link
                className="site-text-link"
                href={project.href}
                aria-current={project.slug === slug ? 'page' : undefined}
              >
                {project.title.split(' · ')[0]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
