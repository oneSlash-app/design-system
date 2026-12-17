'use client';
import React, { useId } from 'react';
import Link from './link';
import type { SiteBrand } from './siteHeader';
import { SiteBrandLink } from '../internal/siteBrand';
import { RollText } from '../internal/rollText';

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
  /** Drawn first, before the brand: a `Closing` (layout `centered`) or any last words and actions */
  closing?: React.ReactNode;
  /** The brand name very large across the foot, after everything else. Hidden from readers, since the brand link names the site. Needs `brand`; it draws the name even when the brand is a picture. */
  largeLogo?: boolean;
  /** From md, the brand, `badge` and `legal` sit in a column beside the link columns. On a phone everything stacks as usual. */
  brandBeside?: boolean;
  /** `roll` rolls the letters of each footer link on hover and focus, and keeps them still for a reader who asks for less motion. A rolled link has no underline. Default 'none'. */
  linkMotion?: 'none' | 'roll';
  /** Drawn right after the brand link, such as a status or a version tag. Needs `brand`. */
  badge?: React.ReactNode;
}

// Written out whole so Tailwind finds them
const columnCount = ['md:grid-cols-1', 'md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3', 'md:grid-cols-4'];

const FooterLink = ({ link, roll }: { link: SiteFooterLink; roll?: boolean }) => (
  <Link
    href={link.href}
    size="body2"
    openInNewTab={link.external}
    announceNewTab={link.external}
    className={roll ? 'group/roll' : undefined}
  >
    {roll ? <RollText text={link.label} /> : link.label}
  </Link>
);

/** A site's footer: the brand, a `<nav aria-label="Footer">` of linked columns and a row of links, and a legal line */
export default function SiteFooter({
  brand,
  columns,
  links,
  legal,
  closing,
  largeLogo,
  brandBeside,
  linkMotion = 'none',
  badge,
}: SiteFooterProps) {
  const hasNav = !!columns?.length || !!links?.length;
  const roll = linkMotion === 'roll';
  const brandLink = brand && (badge ? (
    <div className="flex items-center gap-3">
      <SiteBrandLink brand={brand} />
      {badge}
    </div>
  ) : (
    <SiteBrandLink brand={brand} />
  ));
  const legalLine = legal && <p className="m-0 text-caption text-fg-secondary">{legal}</p>;
  const nav = hasNav && (
    <nav aria-label="Footer" className="flex flex-col gap-xlarge">
      {!!columns?.length && (
        <div className={`grid grid-cols-2 gap-x-4 gap-y-xlarge ${columnCount[Math.min(columns.length, 4)]}`}>
          {columns.map((column) => (
            <FooterColumn key={column.title} column={column} roll={roll} />
          ))}
        </div>
      )}
      {!!links?.length && (
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
          {links.map((link) => (
            <li key={link.href + link.label}>
              <FooterLink link={link} roll={roll} />
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
  // The two-column grid needs both a brand-or-legal column and a nav; otherwise the stacked layout, with no empty cell
  const beside = !!brandBeside && !!(brandLink || legalLine) && !!nav;
  const largeName = largeLogo && brand && (
    <p
      aria-hidden="true"
      className="m-0 text-fg-primary font-semibold leading-none tracking-tight text-[clamp(4rem,18vw,14rem)] [overflow-wrap:anywhere]"
    >
      {brand.name}
    </p>
  );
  // Three slots, always, so the ids React makes for the column titles stay as they were in 2.38.0
  const first = beside ? closing : closing ? <>{closing}{brandLink}</> : brandLink;
  const middle = beside ? (
    <div className="grid grid-cols-1 gap-xlarge md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="flex min-w-0 flex-col gap-xlarge">
        {brandLink}
        {legalLine}
      </div>
      {nav}
    </div>
  ) : (
    nav
  );
  const last = largeName ? <>{!beside && legalLine}{largeName}</> : beside ? null : legalLine;
  return (
    <footer className="border-t border-misc-divider bg-background-default">
      <div className="mx-auto flex w-full max-w-page-wide flex-col gap-xlarge px-xlarge py-xxlarge md:px-xxlarge">
        {first}
        {middle}
        {last}
      </div>
    </footer>
  );
}

function FooterColumn({ column, roll }: { column: SiteFooterColumn; roll?: boolean }) {
  const titleId = useId();
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p id={titleId} className="m-0 text-subtitle2 text-fg-primary">
        {column.title}
      </p>
      <ul aria-labelledby={titleId} className="m-0 flex list-none flex-col gap-2 p-0">
        {column.links.map((link) => (
          <li key={link.href + link.label}>
            <FooterLink link={link} roll={roll} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export { SiteFooter };
