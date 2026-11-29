'use client';
import React, { useId } from 'react';
import Link from './link';
import type { SiteBrand } from './siteHeader';
import { SiteBrandLink } from '../internal/siteBrand';

export interface SiteFooterLink {
  label: string;
  href: string;
  /** Opens in a new tab and says so: a small icon and the hidden words '(opens in a new tab)' */
  external?: boolean;
}

export interface SiteFooterColumn {
  title: string;
  links: SiteFooterLink[];
}

interface SiteFooterProps {
  brand?: SiteBrand;
  /** Titled lists of links: two across on a phone, up to four from md */
  columns?: SiteFooterColumn[];
  /** Links without a column: one row that wraps */
  links?: SiteFooterLink[];
  /** The caption line, e.g. '© 2026 Acme' */
  legal?: string;
}

// Written out whole so Tailwind finds them
const columnCount = ['md:grid-cols-1', 'md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3', 'md:grid-cols-4'];

const FooterLink = ({ link }: { link: SiteFooterLink }) => (
  <Link href={link.href} size="body2" openInNewTab={link.external} announceNewTab={link.external}>
    {link.label}
  </Link>
);

/** A site's footer: the brand, a `<nav aria-label="Footer">` of linked columns and a row of links, and a legal line */
export default function SiteFooter({ brand, columns, links, legal }: SiteFooterProps) {
  const hasNav = !!columns?.length || !!links?.length;
  return (
    <footer className="border-t border-misc-divider bg-background-default">
      <div className="mx-auto flex w-full max-w-page-wide flex-col gap-xlarge px-xlarge py-xxlarge md:px-xxlarge">
        {brand && <SiteBrandLink brand={brand} />}
        {hasNav && (
          <nav aria-label="Footer" className="flex flex-col gap-xlarge">
            {!!columns?.length && (
              <div className={`grid grid-cols-2 gap-x-4 gap-y-xlarge ${columnCount[Math.min(columns.length, 4)]}`}>
                {columns.map((column) => (
                  <FooterColumn key={column.title} column={column} />
                ))}
              </div>
            )}
            {!!links?.length && (
              <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
                {links.map((link) => (
                  <li key={link.href + link.label}>
                    <FooterLink link={link} />
                  </li>
                ))}
              </ul>
            )}
          </nav>
        )}
        {legal && <p className="m-0 text-caption text-fg-secondary">{legal}</p>}
      </div>
    </footer>
  );
}

function FooterColumn({ column }: { column: SiteFooterColumn }) {
  const titleId = useId();
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p id={titleId} className="m-0 text-subtitle2 text-fg-primary">
        {column.title}
      </p>
      <ul aria-labelledby={titleId} className="m-0 flex list-none flex-col gap-2 p-0">
        {column.links.map((link) => (
          <li key={link.href + link.label}>
            <FooterLink link={link} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export { SiteFooter };
