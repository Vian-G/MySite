import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';
import { imagetools } from 'vite-imagetools';
import { cardUrl, pages, shareUrl } from './src/config/pages';

const outDir = path.resolve(import.meta.dirname, 'dist/public');
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/**
 * Hash routes all return the same HTML, so link previews cannot tell them apart. This writes one real
 * page per route with its own metadata. `main.tsx` reads the route name and opens the matching hash route.
 */
function sharePages(): Plugin {
  return {
    name: 'share-pages',
    apply: 'build',
    async writeBundle() {
      const html = await readFile(path.join(outDir, 'index.html'), 'utf8');
      const cards = new Set(await readdir(path.join(import.meta.dirname, 'public/social')));
      await Promise.all(pages.map(async (page) => {
        if (!cards.has(`${page.card}.webp`)) throw new Error(`Missing preview image for ${page.path}. Run pnpm build:social-cards.`);
        if (page.path === '/') return;
        let output = html;
        const replace = (pattern: RegExp, value: string) => {
          if (!pattern.test(output)) throw new Error(`index.html no longer matches ${pattern}`);
          output = output.replace(pattern, (_, before: string, after: string) => before + escape(value) + after);
        };
        const meta = (name: string, value: string) => replace(new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*(")`), value);
        replace(/(<title>)[^<]*(<\/title>)/, page.title);
        for (const name of ['og:title', 'twitter:title', 'og:image:alt', 'twitter:image:alt']) meta(name, page.title);
        for (const name of ['description', 'og:description', 'twitter:description']) meta(name, page.description);
        for (const name of ['og:image', 'twitter:image']) meta(name, cardUrl(page.card));
        meta('og:url', shareUrl(page.path));
        replace(/(<link rel="canonical" href=")[^"]*(")/, shareUrl(page.path));
        output = output.replace('</head>', `  <meta name="portfolio-route" content="${page.path}" />\n  </head>`);
        const directory = path.join(outDir, page.path);
        await mkdir(directory, { recursive: true });
        await writeFile(path.join(directory, 'index.html'), output);
      }));
    },
  };
}

export default defineConfig({
  base: '/user/viang/',  
  plugins: [react(), tailwindcss(), imagetools(), sharePages()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(import.meta.dirname, 'attached_assets'),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir,
    emptyOutDir: true,
  },
  server: {
    port: Number(process.env.PORT) || 5173,
    host: '0.0.0.0',
    fs: { strict: true },
  },
  preview: {
    port: Number(process.env.PORT) || 4173,
    host: '0.0.0.0',
  },
});
