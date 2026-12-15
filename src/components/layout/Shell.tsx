import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowUpRight } from 'lucide-react';
import { EMAIL, LINKEDIN_URL, GITHUB_URL, LOCATION_STATUS } from '@/config/contact';
import { ResumeAction } from '@/components/ui/ResumeAction';

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'Projects', path: '/projects' },
  { label: 'About', path: '/about' },
  { label: 'Academics', path: '/academics' },
  { label: 'Résumé', path: '/resume' },
];

export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const previousLocation = useRef(location);

  useLayoutEffect(() => {
    if (previousLocation.current === location) return;
    previousLocation.current = location;
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className="site-shell">
      <a
        className="site-skip"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="site-masthead">
        <div className="site-container">
          <Link className="site-brand" href="/">Vian Garg</Link>
          <nav aria-label="Primary navigation">
            {navItems.map(({ label, path }) => {
              const current = location === path ? 'page' : location.startsWith(path + '/') ? 'location' : undefined;
              return <Link key={path} href={path} aria-current={current}>{label}</Link>;
            })}
            <a className="site-contact" href={`mailto:${EMAIL}`}>Contact</a>
          </nav>
        </div>
      </header>

      <main id="main-content" ref={mainRef} tabIndex={-1} className="site-container site-main">
        {children}
      </main>

      <footer className="site-footer">
        <div className="site-container">
          <div>
            <p className="site-brand">Vian Garg</p>
            <p className="site-note">{LOCATION_STATUS}</p>
          </div>
          <nav aria-label="Footer links">
            <a href={`mailto:${EMAIL}`}>Email</a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>
            <ResumeAction mode="view">
              {(onClick) => (
                <button type="button" onClick={onClick}>Résumé <ArrowUpRight size={13} aria-hidden="true" /></button>
              )}
            </ResumeAction>
          </nav>
        </div>
      </footer>
    </div>
  );
}
