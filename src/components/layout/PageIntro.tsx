import type { ReactNode } from 'react';

interface PageIntroProps {
  title: string;
  eyebrow?: ReactNode;
  description?: string;
  children?: ReactNode;
}

export function PageIntro({ title, eyebrow, description, children }: PageIntroProps) {
  return (
    <header className="site-intro">
      <div>
        {eyebrow}
        <h1>{title}</h1>
      </div>
      {(description || children) && (
        <div className="site-intro-detail">
          {description && <p>{description}</p>}
          {children}
        </div>
      )}
    </header>
  );
}
