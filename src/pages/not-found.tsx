import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { PageIntro } from '@/components/layout/PageIntro';
import { useSEO } from '@/hooks/use-seo';

export default function NotFound() {
  useSEO('404 | Vian Garg', 'Page not found.');

  useEffect(() => {
    window.location.replace(import.meta.env.BASE_URL);
  }, []);

  return (
    <PageIntro title="Page not found" description="This address does not match a page or case study.">
      <div className="site-actions">
        <Link className="site-button" href="/">Return home <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </PageIntro>
  );
}
