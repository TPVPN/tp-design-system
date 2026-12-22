import { SITE } from '@/app/routes';
import { LogoMark } from '@/components/brand/LogoMark';

/** Logo, product name and what this site is; the logo always stands on white. */
export function Brand({ size = 32 }: { size?: number }) {
  return (
    <>
      <LogoMark size={size} title="" />
      <span className="text-[17px] leading-tight font-semibold whitespace-nowrap">
        {SITE.product}
        <span className="ml-2 font-normal text-fg-secondary">{SITE.label}</span>
      </span>
    </>
  );
}
