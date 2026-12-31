import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { EMAIL, LINKEDIN_URL, GITHUB_URL, LOCATION, STUDY } from '@/config/contact';
import { FooterScene } from '@/components/FooterScene';
import { ResumeAction } from '@/components/ui/ResumeAction';

const menuItems = [
  { label: 'About', path: '/about' },
  { label: 'Academics', path: '/academics' },
  { label: 'Résumé', path: '/resume' },
];

/** Starts new pages at the top and returns to the old position on back and forward. */
function useScrollPosition(location: string) {
  const current = useRef(location);
  const positions = useRef(new Map<string, number>());
  const travelled = useRef(false);

  useEffect(() => {
    const onScroll = () => positions.current.set(current.current, window.scrollY);
    const onPop = () => { travelled.current = true; };
    // The browser would otherwise move the outgoing page before the new one renders.
    window.history.scrollRestoration = 'manual';
    const onHide = () => { window.history.scrollRestoration = 'auto'; };
    const onShow = () => { window.history.scrollRestoration = 'manual'; };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPop);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('pageshow', onShow);
    return () => {
      onHide();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('pageshow', onShow);
    };
  }, []);

  return (next: string) => {
    current.current = next;
    window.scrollTo({ top: travelled.current ? positions.current.get(next) ?? 0 : 0, behavior: 'instant' });
    travelled.current = false;
  };
}

function PrimaryNavigation({ location }: { location: string }) {
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  const current = (path: string) => location === path ? 'page' : location.startsWith(path + '/') ? 'location' : undefined;
  return (
    <nav aria-label="Primary navigation" ref={nav}>
      <Link className="site-nav-home" href="/" aria-current={current('/')}>Home</Link>
      <Link href="/projects" aria-current={current('/projects')}>Projects</Link>
      <button ref={toggle} type="button" className="site-menu-toggle" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
        Menu {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
      </button>
      {/* Phones show this as a panel. Wider screens lay the same links out in the row. */}
      <div id="site-menu" className="site-menu" data-open={open} onClick={(event) => { if ((event.target as Element).closest('a')) setOpen(false); }}>
        {menuItems.map(({ label, path }) => <Link key={path} href={path} aria-current={current(path)}>{label}</Link>)}
        <a className="site-contact" href={`mailto:${EMAIL}`}>Contact</a>
      </div>
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const previousLocation = useRef(location);
  const settleScroll = useScrollPosition(location);

  useLayoutEffect(() => {
    if (previousLocation.current === location) return;
    previousLocation.current = location;
    mainRef.current?.focus({ preventScroll: true });
    settleScroll(location);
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
          <PrimaryNavigation location={location} />
        </div>
      </header>

      <main id="main-content" ref={mainRef} tabIndex={-1} className="site-container site-main">
        {children}
      </main>

      <footer className="site-footer site-night">
        <div className="site-container">
          <p className="site-foot-name">Vian Garg</p>
          <div className="site-foot-copy">
            <p>I’m looking for internships in robotics, embedded systems, controls, and hardware software integration.</p>
            <nav aria-label="Footer links">
              <a href={`mailto:${EMAIL}`}>Email</a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={16} aria-hidden="true" /></a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>
              <ResumeAction mode="view">
                {(onClick) => (
                  <button type="button" onClick={onClick}>Résumé <ArrowUpRight size={16} aria-hidden="true" /></button>
                )}
              </ResumeAction>
            </nav>
          </div>
          <dl>
            <div><dt>Studying</dt><dd>{STUDY}</dd></div>
            <div><dt>Based in</dt><dd>{LOCATION}</dd></div>
          </dl>
        </div>
        <FooterScene arc={location === '/projects/emit-lab'} />
      </footer>
    </div>
  );
}
