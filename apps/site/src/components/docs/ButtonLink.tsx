import type { ComponentProps } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cn } from '@/lib/cn';

interface Look {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

/** Classes of the site's own button (site.css `.btn`): ink on white, brand blue on hover. */
export const buttonVariants = ({ variant = 'primary', size = 'md' }: Look = {}): string => `btn btn-${variant} btn-${size}`;

/** In-app navigation as a button. */
export function ButtonLink({ variant, size, className, ...props }: LinkProps & Look) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

/** Download or external link as a button. */
export function ButtonAnchor({ variant, size, className, children, ...props }: ComponentProps<'a'> & Look) {
  return (
    <a className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {children}
    </a>
  );
}

export type ButtonLinkProps = ComponentProps<typeof ButtonLink>;
