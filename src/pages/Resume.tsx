import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { Link } from 'wouter';
import { PageIntro } from '@/components/layout/PageIntro';
import { ResumeAction } from '@/components/ui/ResumeAction';
import { EMAIL } from '@/config/contact';
import { useSEO } from '@/hooks/use-seo';

export default function Resume() {
  useSEO('Résumé | Vian Garg', 'Download the current résumé for a concise overview of education, technical experience, and projects.');

  return (
    <div className="site-stack">
      <PageIntro title="Résumé" description="Education, technical experience, and selected engineering projects." />

      <section className="site-section site-split" aria-labelledby="resume-actions-title">
        <div className="site-prose">
          <h2 className="site-heading" id="resume-actions-title">View or download</h2>
          <p className="site-copy">A brief human check opens the PDF.</p>
        </div>
        <div className="site-actions resume-actions">
          <ResumeAction mode="view">
            {(onClick) => (
              <button type="button" className="site-button" onClick={onClick}>
                View Résumé PDF <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            )}
          </ResumeAction>
          <ResumeAction mode="download">
            {(onClick) => (
              <button type="button" className="site-text-link" onClick={onClick}>
                Download PDF <Download size={16} aria-hidden="true" />
              </button>
            )}
          </ResumeAction>
        </div>
      </section>

      <nav className="site-section site-actions" aria-label="Related links">
        <Link className="site-text-link" href="/projects">See my work <ArrowRight size={16} aria-hidden="true" /></Link>
        <a className="site-text-link" href={`mailto:${EMAIL}`}>Get in touch <ArrowUpRight size={16} aria-hidden="true" /></a>
      </nav>
    </div>
  );
}
