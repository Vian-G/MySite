import { createRoot } from 'react-dom/client';

import App from './App';

import './index.css';

// Shared links land on a static page per route. Move to the matching hash route before rendering.
const shared = document.querySelector<HTMLMetaElement>('meta[name="portfolio-route"]')?.content;
if (shared) window.history.replaceState(null, '', `${import.meta.env.BASE_URL}${window.location.hash || `#${shared}`}`);

createRoot(document.getElementById('root')!).render(<App />);
