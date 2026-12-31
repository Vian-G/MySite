import { useEffect } from 'react';
import { cardUrl, NOT_FOUND, pages, shareUrl } from '@/config/pages';

/** Sets the title and preview tags for a path listed in `config/pages.ts`. */
export function useSEO(path?: string) {
  useEffect(() => {
    const page = pages.find((entry) => entry.path === path) ?? NOT_FOUND;
    const set = (content: string, ...names: string[]) => {
      for (const name of names) {
        document.querySelector<HTMLMetaElement>(`meta[property="${name}"], meta[name="${name}"]`)!.content = content;
      }
    };
    document.title = page.title;
    set(page.title, 'og:title', 'twitter:title', 'og:image:alt', 'twitter:image:alt');
    set(page.description, 'description', 'og:description', 'twitter:description');
    set(cardUrl(page.card), 'og:image', 'twitter:image');
    set(shareUrl(page.path), 'og:url');
  }, [path]);
}
