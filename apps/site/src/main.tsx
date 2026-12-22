import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { BASENAME, Root } from '@/app/Root';
import { preloadPage } from '@/app/routes';
import '@/index.css';

const container = document.getElementById('root')!;
const root = <Root router={(app) => <BrowserRouter basename={BASENAME}>{app}</BrowserRouter>} />;

if (container.firstElementChild) {
  // Prerendered page (scripts/prerender.mjs): have its code ready, then take over the markup that is already there.
  const path = window.location.pathname.slice(BASENAME === '/' ? 0 : BASENAME.length).replace(/(.)\/$/, '$1') || '/';
  void Promise.resolve(preloadPage(path)).finally(() => hydrateRoot(container, root));
} else {
  createRoot(container).render(root);
}
