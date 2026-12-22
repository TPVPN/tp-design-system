import { Link } from 'react-router';
import { DOC_ITEMS, NAV } from '@/app/routes';
import { PageHeader, Section } from '@/components/docs';

export default function SitemapPage() {
  return (
    <>
      <PageHeader title="网站地图" en="Sitemap" description={`${DOC_ITEMS.length} 个页面。`} />
      {NAV.map((section) => (
        <Section key={section.id} id={`map-${section.id}`} title={section.title}>
          <ul className="grid gap-x-10 @min-[640px]:grid-cols-2">
            {section.items.map((item) => (
              <li key={item.path} className="border-b border-[var(--line)]">
                <Link to={item.path} className="group block py-3.5">
                  <span className="text-[18px] font-semibold group-hover:text-[var(--deep)]">{item.title}</span>
                  {item.description && <span className="mt-0.5 line-clamp-2 text-[15px] leading-[1.6] text-fg-secondary">{item.description}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </>
  );
}
