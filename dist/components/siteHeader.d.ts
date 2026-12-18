import React from 'react';
/** The site's name and its way home, shared by `SiteHeader` and `SiteFooter` */
export interface SiteBrand {
    /** Where the brand goes: the home page */
    href: string;
    /** The site's name. It is the logo's alt text, and the text shown when there is no logo. */
    name: string;
    /** The logo's file. Without it the name is shown as text. */
    src?: string;
    /** The logo's size in px; set both so the bar keeps its height while the file loads. Default height 28. */
    width?: number;
    height?: number;
}
export interface SiteHeaderLink {
    label: string;
    href: string;
    /** The page the reader is on: gets `aria-current="page"` */
    current?: boolean;
}
/** A titled group of links: the pages of one section */
export interface SiteHeaderSection {
    title: string;
    links: SiteHeaderLink[];
}
/**
 * How the bar looks over the page:
 * - `solid`: the page color, with a hairline under it (default)
 * - `glass`: the page color at 80% with the page blurred behind it, and a hairline
 * - `clear-until-scrolled`: no bar at the top of the page; glass once the page is scrolled more than 8px, and glass at once when the page opens scrolled.
 *   Keep what is under the top of the page dark or light enough for the links to read.
 * - `clear`: no bar color and no hairline; the page shows through. Keep what is under it dark or light enough for the links.
 */
export type SiteHeaderSurface = 'solid' | 'glass' | 'clear-until-scrolled' | 'clear';
interface SiteHeaderProps {
    brand: SiteBrand;
    /** The main places, in order. From md a row in the bar; below md in the menu. */
    links: SiteHeaderLink[];
    /**
     * The secondary Buttons, e.g. 'Log In': at the end of the bar from md; below md under the links in the menu,
     * and only there. A Button here that opens its own Modal or menu should be moved out: choosing in the menu closes it.
     */
    actions?: React.ReactNode;
    /**
     * The main action, e.g. 'Sign Up': last in the bar at every width, so below md it stays beside the brand and the
     * Menu IconButton. It is not in the menu, so do not repeat it in `actions`.
     */
    phoneAction?: React.ReactNode;
    /**
     * A second row inside the bar at every width, under the brand and the actions: e.g. the section `Tab`s of a docs site.
     * It never moves into the Menu, so keep it short enough for a phone.
     */
    nav?: React.ReactNode;
    /**
     * The pages of the open section, such as a docs section's page list. Below md they show in the menu under the main links,
     * titled, with the `current` page marked. From md they are not shown: the page lists them itself.
     */
    sectionLinks?: SiteHeaderSection;
    /** The Menu IconButton's name, and the Drawer's. Default 'Menu'. */
    menuLabel?: string;
    /** The skip link's text. Default 'Skip to content'. */
    skipLabel?: string;
    /** The id the skip link goes to. Default 'main'. Give `PageShell` (or your `<main>`) `id={mainId}` and `tabIndex={-1}`, so focus can move into it. */
    mainId?: string;
    /** How the bar looks over the page. Default 'solid'. */
    surface?: SiteHeaderSurface;
    /** Where the main links sit from md: `start` after the brand (default), or `center` in the true middle of the bar. */
    linksAlign?: 'start' | 'center';
    /** `roll` rolls the letters of each link in the bar on hover and focus; reduced motion keeps them still. The menu's links stay plain. Default 'none'. */
    linkMotion?: 'none' | 'roll';
    /**
     * The bar takes the tone of what is under its bottom edge: dark over a `SiteSection` with `tone="inverse"`, or one with
     * `toneTurn` once it has turned, and the page tone elsewhere. It puts the theme's `.dark` class on the bar only, so the
     * phone menu keeps the page tone. The colors ease; with reduced motion they change at once. Default false.
     */
    followTone?: boolean;
}
/**
 * A site's bar, sticky at the top: a skip link, the brand, the main links and the actions. Below md the
 * links and `actions` move into a start Drawer a Menu IconButton opens; the brand and the `phoneAction` stay.
 * With no `links` and no `actions` there is no Main nav, no Menu IconButton and no Drawer, unless `sectionLinks` gives the menu
 * the open section's pages.
 * While mounted it sets `--os-header-offset` (its height) on `<html>`; `PageShell` with `aside` gives its level 2 and 3 headings
 * `scroll-margin-top: var(--os-header-offset, 0px)`, so a `#hash` link lands below the bar. Other headings need the same.
 * Use one SiteHeader per page: there is one `--os-header-offset`, and unmounting any header removes it.
 */
export default function SiteHeader({ brand, links, actions, phoneAction, nav, sectionLinks, menuLabel, skipLabel, mainId, surface, linksAlign, linkMotion, followTone, }: SiteHeaderProps): React.JSX.Element;
export { SiteHeader };
