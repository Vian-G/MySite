import type { CSSProperties, ReactNode } from 'react';

interface PageIntroProps {
  /** Text after the first middle dot is set smaller, as a second line. */
  title: string;
  eyebrow?: ReactNode;
  description?: string;
  children?: ReactNode;
  /** Facts along the bottom, or beside the description when there is no picture. */
  aside?: ReactNode;
}

/** Characters on the longest line, which decides how large the title can be. */
function longestLine(name: string) {
  // Capitals are wider than small letters.
  const size = (text: string) => text.length + (text.match(/[A-Z]/g)?.length ?? 0) * 0.3;
  const word = Math.max(...name.split(' ').map(size)), whole = size(name), long = name.length > 18;
  return { word: long ? Math.max(word, whole / 2.4) : word, line: long ? whole / 1.9 : whole };
}

/** The title and copy at the top of a page. `Journey` places these beside its model. */
export function IntroParts({ title, eyebrow, description, children, aside }: PageIntroProps) {
  const [name, ...detail] = title.split(' · ');
  const { word, line } = longestLine(name);
  return (
    <>
      {eyebrow && <div className="page-eyebrow">{eyebrow}</div>}
      <h1 className="page-title" style={{ '--word': word, '--line': line } as CSSProperties}>
        {name}
        {detail.length > 0 && <><span className="sr-only"> · </span><span className="site-title-detail">{detail.join(' · ')}</span></>}
      </h1>
      {(description || children) && (
        <div className="page-copy">
          {description && <p>{description}</p>}
          {children}
        </div>
      )}
      {aside && <div className="page-aside">{aside}</div>}
    </>
  );
}

export function PageIntro({ picture, ...props }: PageIntroProps & { /** Overlaps the lower edge of the title. */ picture?: ReactNode }) {
  return (
    <header className="page-head">
      <IntroParts {...props} />
      {picture && <div className="page-slot">{picture}</div>}
    </header>
  );
}
