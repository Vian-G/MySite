import type { ComponentType, ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';
import { FactList } from '@/components/layout/FactList';
import { IntroParts, PageIntro } from '@/components/layout/PageIntro';
import { Tread } from '@/components/Tread';
import { Stat } from '@/components/ui/Stat';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import { getAdjacentProjects, projects, shortTitle } from '@/config/projects';
import { imageAttributes, type ImageSource } from '@/types/images';
import './ProjectLayout.css';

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
  layout?: 'tall' | 'arc' | 'field' | 'slide';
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
  /** A model that travels from the title to its own chapter. */
  journey?: { title: string; Model: ComponentType<{ intro: ReactNode; title: ReactNode; titleId: string }> };
  /** An interactive figure, shown full width between the introduction and the details. */
  model?: CaseSectionProps;
  /** Full width sections after the evidence. */
  after?: ReactNode;
  evidenceTitle?: string;
  /** A main action beside the introduction, such as a link to play the project. */
  action?: ReactNode;
  reinforced: string;
  slots?: ReactNode;
  photos?: ProjectPhoto[];
  links?: ProjectLink[];
}

interface CaseSectionProps {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}

export function CaseSection({ title, intro, children }: CaseSectionProps) {
  return (
    <section className="site-section case-section">
      <div className="case-section-head">
        <h2 className="site-heading">{title}</h2>
        {intro && <p className="site-copy">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

/** The outcome and the role, before any long reading. */
export function CaseSummary({ slug, facts }: { slug: string; facts: { label: string; value: string }[] }) {
  const project = projects.find((entry) => entry.slug === slug)!;
  return (
    <dl className="case-summary">
      <div><dt>Result</dt><dd>{project.result}</dd></div>
      {facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

// These appear in the summary under the title.
const SUMMARY_KEYS = ['ROLE', 'TIMEFRAME'];
const sentenceCase = (key: string) => key.charAt(0) + key.slice(1).toLowerCase();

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
  journey,
  model,
  after,
  evidenceTitle = 'Process and evidence',
  action,
  reinforced,
  slots,
  photos = [],
  links = [],
}: ProjectLayoutProps) {
  const leadPhoto = cover ? undefined : photos[0];
  const gallery = cover ? photos : photos.slice(1);
  const splitCover = cover?.layout;
  const coverClass = splitCover ? `case-cover-${splitCover}` : 'case-cover-wide';
  const summary = metadata.filter(({ key }) => SUMMARY_KEYS.includes(key));
  const details = metadata.filter(({ key }) => key !== 'TOOLS' && !SUMMARY_KEYS.includes(key));
  const leadFigure = primaryFigure && (
    <TechnicalFigure label={primaryFigure.label} caption={primaryFigure.caption}>
      {primaryFigure.content}
    </TechnicalFigure>
  );

  const intro = {
    title,
    eyebrow: (
      <Link href="/projects" className="site-text-link">
        <ArrowLeft size={16} aria-hidden="true" /> All projects
      </Link>
    ),
    description: subtitle,
    children: action && <div className="site-actions">{action}</div>,
    aside: <CaseSummary slug={slug} facts={summary.map(({ key, value }) => ({ label: sentenceCase(key), value }))} />,
  };
  const { stat } = projects.find((entry) => entry.slug === slug)!;

  return (
    <article className="site-stack">
      {journey
        ? <journey.Model intro={<IntroParts {...intro} />} titleId="model-title" title={<h2 id="model-title" className="site-heading">{journey.title}</h2>} />
        : <PageIntro {...intro} />}
      {journey && <Tread />}

        <div className={splitCover ? 'site-split case-lead case-lead-split' : 'case-lead'}>
          {cover && (
            <figure className={`site-figure case-cover ${coverClass}`}>
              <img {...cover.image} fetchPriority={journey ? undefined : 'high'} loading={journey ? 'lazy' : undefined} decoding="async" />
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
            {objective && <p className="site-copy"><strong>The goal.</strong> {objective}</p>}
            {splitCover && leadFigure}
          </section>
        </div>

      {model && <CaseSection {...model} />}

      <div className="site-section case-body">
        <div className="case-evidence">
          {challenges && challenges.length > 0 && (
            <section>
              <h2 className="site-heading">Key challenges</h2>
              <ul className="site-bullets site-copy">
                {challenges.map((item) => <li key={item}>{item}</li>)}
              </ul>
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
          {slots && (
            <section>
              <h2 className="site-heading">{evidenceTitle}</h2>
              <div className="case-evidence site-copy">{slots}</div>
            </section>
          )}
        </div>

        <aside className="case-aside" aria-label="Project details and resources">
          {details.length > 0 && (
            <section>
              <h2 className="site-entry-title">Project details</h2>
              <FactList items={details.map(({ key, value }) => ({ label: sentenceCase(key), value }))} />
            </section>
          )}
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

      <section className="site-night case-results">
        <h2 className="site-heading">Results</h2>
        <div>
          <p className="case-result">{reinforced}</p>
          {stat && <Stat {...stat} />}
        </div>
      </section>

      {after}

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

      <Tread back />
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
          <strong>{shortTitle(prev)}</strong>
        </Link>
        <Link href={next.href} data-testid="nav-next">
          <span className="site-kicker">Next project <ArrowRight size={16} aria-hidden="true" /></span>
          <strong>{shortTitle(next)}</strong>
        </Link>
      </nav>
      <details className="site-disclosure case-index">
        <summary>All projects</summary>
        <nav aria-label="Project navigation">
          <ul className="project-index-links">
            {projects.map((project) => (
              <li key={project.slug}>
                <Link
                  className="site-text-link"
                  href={project.href}
                  aria-current={project.slug === slug ? 'page' : undefined}
                >
                  {shortTitle(project)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </details>
    </>
  );
}
