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
/** A site's footer: the brand, a `<nav aria-label="Footer">` of linked columns and a row of links, and a legal line */
export default function SiteFooter({ brand, columns, links, legal, closing, largeLogo, brandBeside, linkMotion, badge, }: SiteFooterProps): React.JSX.Element;
export { SiteFooter };
