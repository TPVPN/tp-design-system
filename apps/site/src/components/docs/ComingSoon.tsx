import { findNavItem } from '@/app/routes';
import { PageHeader } from '@/components/docs/PageHeader';

/** Page body used until a page is written. */
export function ComingSoon({ path }: { path: string }) {
  const item = findNavItem(path);
  return <PageHeader title={item?.title ?? path} en={item?.en} description={item?.description} />;
}
