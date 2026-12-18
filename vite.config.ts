import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { imagetools } from 'vite-imagetools';

export default defineConfig({
  base: '/user/viang/',  
  plugins: [react(), tailwindcss(), imagetools(), {
    name: 'portfolio-preview',
    apply: 'build',
    transformIndexHtml(html, { bundle }) {
      const preview = Object.values(bundle ?? {})
        .filter(file => file.type === 'asset' && /^assets\/moon-miners-field-test-.*\.webp$/.test(file.fileName))
        .map(file => file.type === 'asset' ? file : null)
        .filter(file => file !== null)
        .sort((a, b) => b.source.length - a.source.length)[0];
      if (!preview) throw new Error('Missing Moon Miners social preview');
      return html.replaceAll('portfolio-preview.webp', preview.fileName);
    },
  }],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(import.meta.dirname, 'attached_assets'),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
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
