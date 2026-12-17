import React from 'react';
import NextLink from 'next/link';
import { ArrowRight } from 'lucide-react';
import Icon from '../components/icon';
import { focusRing } from '../components/sharedStyles';

const pill = 'inline-flex items-center rounded-full border border-misc-divider px-3 py-1 text-caption text-fg-primary';

/** A small outlined label, a link when it has an `href`. Shared by `Hero` and `SectionIntro`, not public. */
export function Pill({ children, href }: { children: React.ReactNode; href?: string }) {
  if (!href) return <span className={pill}>{children}</span>;
  const className = `${pill} gap-1 transition-colors duration-[var(--os-duration-fast)] hover:bg-background-accent100 motion-reduce:transition-none ${focusRing}`;
  // An outside address opens in a new tab and says so, as Link does
  const external = /^https?:\/\//.test(href);
  const content = (
    <>
      {children}
      <Icon icon={ArrowRight} size="small" color="inherit" />
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <NextLink href={href} className={className}>
      {content}
    </NextLink>
  );
}
