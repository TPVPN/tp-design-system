import { StrictMode, type ReactNode } from 'react';
import { FlagProvider } from '@tpvpn/ui/components/tp/flag';
import App from '@/app/App';
import { asset } from '@/lib/assets';

/** The app without its router: the browser and the prerender step put their own around it. */
export function Root({ router }: { router: (app: ReactNode) => ReactNode }) {
  return (
    <StrictMode>
      {router(
        // circle-flags live in public/brand/flags (mirrored from @tpvpn/brand)
        <FlagProvider baseUrl={asset('brand/flags/')}>
          <App />
        </FlagProvider>,
      )}
    </StrictMode>
  );
}

/** Vite's BASE_URL always ends with "/"; React Router wants no trailing slash. */
export const BASENAME = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';
