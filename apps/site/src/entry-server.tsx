import { text } from 'node:stream/consumers';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import { BASENAME, Root } from '@/app/Root';
import { ALL_PATHS, findNavItem, findSection, pageDescription, pageTitle, SITE } from '@/app/routes';

export { ALL_PATHS, SITE };

/** Full markup of one route, lazy page included. */
export async function render(path: string): Promise<string> {
  const location = BASENAME === '/' ? path : BASENAME + path;
  const { prelude } = await prerenderToNodeStream(
    <Root
      router={(app) => (
        <StaticRouter basename={BASENAME} location={location}>
          {app}
        </StaticRouter>
      )}
    />,
  );
  return text(prelude);
}

export function meta(path: string) {
  const item = path === '/' ? undefined : findNavItem(path);
  const section = findSection(path);
  return { title: pageTitle(path), description: pageDescription(path), crumbs: item && section ? [section.title, item.title] : [] };
}
