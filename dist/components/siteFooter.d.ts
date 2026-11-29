import React from 'react';
import type { SiteBrand } from './siteHeader';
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
/** A site's footer: the brand, a `<nav aria-label="Footer">` of linked columns and a row of links, and a legal line */
export default function SiteFooter({ brand, columns, links, legal }: SiteFooterProps): React.JSX.Element;
export { SiteFooter };
