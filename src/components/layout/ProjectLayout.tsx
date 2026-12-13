import React from 'react';
import { MetalDataPlate } from '@/components/ui/MetalDataPlate';
import { PaperSheet } from '@/components/ui/PaperSheet';
import { FolderTab } from '@/components/ui/FolderTab';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import { PhysicalButton } from '@/components/ui/PhysicalButton';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';
import { getAdjacentProjects, projectNavLabel } from '@/config/projects';
import { useSidebarParallax } from '@/hooks/use-sidebar-parallax';
import type { ImageSource } from '@/types/images';

export interface ProjectPhoto {
  src: ImageSource;
  caption?: string;
  altText?: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

/** An explicit ordered entry in the metadata table. */
export interface ProjectMetadataEntry {
  key: string;
  value: string;
}

interface ProjectLayoutProps {
  slug: string;
  plateText: string;
  title: string;
  subtitle: string;
  /** Ordered array of key/value pairs rendered in the metadata table. */
  metadata: ProjectMetadataEntry[];
  brief: string;
  objective?: string;
  workedOn?: string[];
  approach: string[] | React.ReactNode;
  challenges?: string[] | React.ReactNode;
  primaryFigure?: {
    svg: React.ReactNode;
    label: string;
    caption?: string;
    contentClassName?: string;
  };
  reinforced: string;
  slots?: React.ReactNode;
  photos?: ProjectPhoto[];
  links?: ProjectLink[];
}

export function ProjectLayout({
  slug,
  plateText,
  title,
  subtitle,
  metadata,
  brief,
  objective,
  workedOn,
  approach,
  challenges,
  primaryFigure,
  reinforced,
  slots,
  photos,
  links,
}: ProjectLayoutProps) {
  const { prev, next } = getAdjacentProjects(slug);
  const hasPhotos = photos && photos.length > 0;
  const hasLinks = links && links.length > 0;
  const sidebarRef = useSidebarParallax<HTMLElement>();

  const SectionHead = ({ children }: { children: React.ReactNode }) => (
    <h2 className="font-mono text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider mb-4 border-b border-border pb-2 flex items-center gap-2">
      <div className="w-1.5 h-1.5 bg-primary rounded-[1px]" />
      {children}
    </h2>
  );

  const linkButtons = hasLinks ? (
    <div className="flex flex-col gap-2">
      {links!.map((link, idx) => (
        <a
          key={idx}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[2px]"
        >
          <PhysicalButton asDiv variant="rust" size="lg" className="w-full justify-between gap-2 text-lg py-4">
            {link.label}
            <ArrowUpRight className="w-5 h-5 shrink-0" strokeWidth={2} aria-hidden="true" />
          </PhysicalButton>
        </a>
      ))}
    </div>
  ) : null;

  const photoFigures = hasPhotos ? photos!.map((photo, idx) => (
    <TechnicalFigure
      key={idx}
      src={photo.src}
      caption={photo.caption ?? ''}
      altText={photo.altText ?? photo.caption ?? title}
      figureNumber={String(idx + 2).padStart(2, '0')}
      label={`PHOTO / FIG. ${String(idx + 2).padStart(2, '0')}`}
    />
  )) : null;

  return (
    <div className="animate-in fade-in duration-700 pb-16 flex flex-col gap-8">

      <FolderTab />
      <div className="-mt-4">
        <MetalDataPlate>{plateText}</MetalDataPlate>
      </div>

      <div className={hasPhotos
        ? 'w-full grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10 items-start'
        : 'w-full max-w-3xl flex flex-col gap-8'
      }>

        {/* LEFT — body */}
        <div className="flex flex-col gap-8 min-w-0">
          <PaperSheet className="p-8 md:p-12 w-full" variant="clipped">
            <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-4 leading-tight">{title}</h1>
            <p className="font-sans text-lg text-muted-foreground">{subtitle}</p>
          </PaperSheet>

          {primaryFigure && <TechnicalFigure
            caption={primaryFigure.caption || title}
            label={primaryFigure.label}
            altText={`Conceptual system schematic for ${title}`}
            figureNumber="01"
            contentClassName={primaryFigure.contentClassName}
          >
            {primaryFigure.svg}
          </TechnicalFigure>}

          <div className="flex flex-col gap-3 w-full bg-secondary/30 p-6 border border-border/50">
            {metadata.map(({ key, value }) => (
              <div key={key} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 border-b border-border/40 pb-2 last:border-0 last:pb-0">
                <span className="font-mono text-[10px] sm:text-xs text-muted-foreground w-24 shrink-0 uppercase tracking-wider">{key}</span>
                <span className="font-mono text-[10px] sm:text-xs text-secondary-foreground">{value}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-12">
            <section>
              <SectionHead>Overview</SectionHead>
              <p className="font-sans text-foreground leading-relaxed">{brief}</p>
            </section>

            {objective && (
              <section>
                <SectionHead>Objective</SectionHead>
                <p className="font-sans text-foreground leading-relaxed">{objective}</p>
              </section>
            )}

            {workedOn && workedOn.length > 0 && (
              <section>
                <SectionHead>What I built</SectionHead>
                <ul className="list-disc list-inside font-sans text-foreground leading-relaxed space-y-2">
                  {workedOn.map((item, idx) => (
                    <li key={idx} className="pl-1 marker:text-muted-foreground">{item}</li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <SectionHead>Tools &amp; Stack</SectionHead>
              {Array.isArray(approach) ? (
                <div className="flex flex-wrap gap-2">
                  {approach.map((item, idx) => (
                    <span key={idx} className="font-mono text-[10px] sm:text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-[2px] border border-border shadow-sm uppercase tracking-wider">
                      {item}
                    </span>
                  ))}
                </div>
              ) : approach}
            </section>

            {challenges && (
              <section>
                <SectionHead>Key Challenges</SectionHead>
                {Array.isArray(challenges) ? (
                  <ul className="list-disc list-inside font-sans text-foreground leading-relaxed space-y-2">
                    {challenges.map((item, idx) => (
                      <li key={idx} className="pl-1 marker:text-muted-foreground">{item}</li>
                    ))}
                  </ul>
                ) : (
                  <div className="font-sans text-foreground leading-relaxed">{challenges}</div>
                )}
              </section>
            )}

            {slots && <section>
              <SectionHead>Process and evidence</SectionHead>
              <div className="flex flex-col gap-6">
                {primaryFigure && <p className="font-sans text-sm text-muted-foreground italic">Project illustration above. Supporting diagrams and evidence below.</p>}
                {slots}
              </div>
            </section>}

            <section>
              <SectionHead>Results &amp; lessons learned</SectionHead>
              <p className="font-sans text-foreground leading-relaxed border-l-2 border-primary/60 pl-4 py-1">{reinforced}</p>
            </section>
          </div>

          {/* Mobile: links + photos below body */}
          {(hasLinks || hasPhotos) && (
            <div className="lg:hidden flex flex-col gap-5 mt-4">
              {linkButtons}
              {photoFigures}
            </div>
          )}
        </div>

        {/* RIGHT — proportional-scroll photo column, desktop only */}
        {hasPhotos && (
          <div className="hidden lg:block relative">
            <aside
              ref={sidebarRef}
              className="flex flex-col gap-5 will-change-transform"
            >
              {linkButtons}
              {photoFigures}
            </aside>
          </div>
        )}

        {/* No photos but has links — show on desktop inline after body */}
        {!hasPhotos && hasLinks && (
          <div className="flex flex-col gap-2 mt-2">
            {linkButtons}
          </div>
        )}

      </div>

      <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 border-t border-border">
        <Link href={prev.href} className="w-full sm:w-auto outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[2px]">
          <PhysicalButton asDiv variant="graphite" className="w-full sm:w-auto flex gap-3 text-xs" data-testid="nav-prev">
            <span className="text-muted-foreground/70 inline-flex items-center gap-1"><ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" /> Previous</span>
            <span>{projectNavLabel(prev)}</span>
          </PhysicalButton>
        </Link>
        <Link href={next.href} className="w-full sm:w-auto outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[2px]">
          <PhysicalButton asDiv variant="graphite" className="w-full sm:w-auto flex gap-3 text-xs" data-testid="nav-next">
            <span>{projectNavLabel(next)}</span>
            <span className="text-muted-foreground/70 inline-flex items-center gap-1">Next <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" /></span>
          </PhysicalButton>
        </Link>
      </div>
    </div>
  );
}
