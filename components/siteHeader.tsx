'use client';
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import Drawer from './drawer';
import IconButton from './iconButton';
import { focusRing } from './sharedStyles';
import { SiteBrandLink } from '../internal/siteBrand';
import { RollText } from '../internal/rollText';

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

// The bar's classes for each surface; 'solid' is the 2.38.0 string, so a bar without `surface` is unchanged
const SURFACE_CLASS: Record<SiteHeaderSurface, string> = {
  solid: 'sticky top-0 z-10 border-b border-misc-divider bg-background-default',
  glass: 'sticky top-0 z-10 bg-background-default/80 backdrop-blur-md border-b border-misc-divider',
  clear: 'sticky top-0 z-10',
  // The hairline is there but transparent, so the bar does not change height when it fills in
  'clear-until-scrolled':
    'sticky top-0 z-10 border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none data-[first-read=true]:transition-none data-[scrolled=true]:border-misc-divider data-[scrolled=true]:bg-background-default/80 data-[scrolled=true]:backdrop-blur-md',
};

// followTone: the bar and its links ease their colors when the tone under them changes. Behind motion-safe, so reduced
// motion changes at once
const FOLLOW_TONE = 'motion-safe:transition-colors motion-safe:duration-[var(--os-duration-slide)] motion-safe:ease-out';
// 'clear-until-scrolled' has its own transition: followTone adds color to its list, so the bar has one transition set
const CLEAR_UNTIL_SCROLLED_TRANSITION = 'transition-[background-color,border-color,backdrop-filter]';

// A layout effect does not run on the server and warns there
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// How far the page scrolls before a 'clear-until-scrolled' bar turns to glass
const SCROLLED_AFTER = 8;

// Tailwind's md breakpoint: the links are a row in the bar from here up
const WIDE = '(min-width: 768px)';

/**
 * A site's bar, sticky at the top: a skip link, the brand, the main links and the actions. Below md the
 * links and `actions` move into a start Drawer a Menu IconButton opens; the brand and the `phoneAction` stay.
 * With no `links` and no `actions` there is no Main nav, no Menu IconButton and no Drawer, unless `sectionLinks` gives the menu
 * the open section's pages.
 * While mounted it sets `--os-header-offset` (its height) on `<html>`; `PageShell` with `aside` gives its level 2 and 3 headings
 * `scroll-margin-top: var(--os-header-offset, 0px)`, so a `#hash` link lands below the bar. Other headings need the same.
 * Use one SiteHeader per page: there is one `--os-header-offset`, and unmounting any header removes it.
 */
export default function SiteHeader({
  brand,
  links,
  actions,
  phoneAction,
  nav,
  sectionLinks,
  menuLabel = 'Menu',
  skipLabel = 'Skip to content',
  mainId = 'main',
  surface = 'solid',
  linksAlign = 'start',
  linkMotion = 'none',
  followTone = false,
}: SiteHeaderProps) {
  const drawerId = useId();
  const sectionTitleId = useId();
  // Without links, actions or section links there is nothing for a Menu to hold
  const hasMenu = links.length > 0 || !!actions || !!sectionLinks?.links.length;
  const [menuOpen, setMenuOpen] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  // Only read for 'clear-until-scrolled'. The server renders false; the first client effect reads the real scroll.
  const [scrolled, setScrolled] = useState(false);
  // True until the first read has painted, so a page that opens scrolled shows glass at once and does not fade it in
  const [firstRead, setFirstRead] = useState(true);
  // Only read with followTone: true while what is under the bar's bottom edge is dark. The server renders the page tone.
  const [toneDark, setToneDark] = useState(false);
  // The read skips while the menu is open, and runs once when it closes
  const menuOpenRef = useRef(false);
  menuOpenRef.current = menuOpen;
  const readToneRef = useRef<(() => void) | null>(null);
  // Set when widening closes the Drawer while focus was in it: the Menu IconButton it would go back to is hidden from md up
  const refocusAfterWiden = useRef(false);

  // Publish the bar's height for what sticks or scrolls below it (PageShell's aside, OnThisPage, heading scroll-margin,
  // a SiteSection with underHeader). A layout effect sets it before the first client paint, so a window Hero does not shrink after it.
  useIsomorphicLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty('--os-header-offset', `${bar.getBoundingClientRect().height}px`);
    publish();
    // On a server-rendered page the browser scrolled to the #hash before the offset existed, so the heading sits under
    // the bar. Scroll to it once more, now with the scroll margin. Only on the first publish, never on a resize.
    let target: HTMLElement | null = null;
    try {
      target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    } catch {
      // a malformed hash names no heading
    }
    // Only a heading under the bar: one far above it means the person (or the browser's restore) scrolled on
    const top = target?.getBoundingClientRect().top;
    if (target && top !== undefined && top > -2 && top < bar.getBoundingClientRect().height) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    const observer = new ResizeObserver(publish);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--os-header-offset');
    };
  }, []);

  // A layout effect reads the scroll before the first paint, so the bar never paints clear and then runs the transition
  useIsomorphicLayoutEffect(() => {
    if (surface !== 'clear-until-scrolled') return;
    const read = () => setScrolled(window.scrollY > SCROLLED_AFTER);
    read();
    // The transition is switched on after two frames: the first has painted the bar in its real state
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setFirstRead(false));
    });
    window.addEventListener('scroll', read, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
      window.removeEventListener('scroll', read);
    };
  }, [surface]);

  // Read the tone under the bar's bottom edge before the first paint, then on scroll (once a frame), on resize, and when
  // a SiteSection with toneTurn turns (os-tone-change is sent after its class is on the page, so no scroll is needed).
  // Fixed layers are not the page: the open menu and its scrim, a toast or a banner are skipped.
  useIsomorphicLayoutEffect(() => {
    const bar = barRef.current;
    if (!followTone || !bar) return;
    let frame = 0;
    const inFixed = (el: Element) => {
      for (let node: Element | null = el; node; node = node.parentElement) {
        if (getComputedStyle(node).position === 'fixed') return true;
      }
      return false;
    };
    const read = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (menuOpenRef.current) return;
      const under = document
        .elementsFromPoint(window.innerWidth / 2, bar.getBoundingClientRect().bottom - 1)
        .find((el) => !bar.contains(el) && !inFixed(el));
      setToneDark(!!under && getComputedStyle(under).getPropertyValue('--os-mode').trim() === 'dark');
    };
    readToneRef.current = read;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('os-tone-change', read);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('os-tone-change', read);
      readToneRef.current = null;
      setToneDark(false);
    };
  }, [followTone]);

  // Reads once when the menu closes: what is under the bar may have changed while it was open
  useEffect(() => {
    if (!menuOpen) readToneRef.current?.();
  }, [menuOpen]);

  // The Drawer is for a phone: widening past md closes it, so the page is never left locked under it
  useEffect(() => {
    if (!menuOpen) return;
    const wide = window.matchMedia(WIDE);
    const closeIfWide = () => {
      if (!wide.matches) return;
      refocusAfterWiden.current = !!document.getElementById(drawerId)?.contains(document.activeElement);
      setMenuOpen(false);
    };
    closeIfWide();
    wide.addEventListener('change', closeIfWide);
    return () => wide.removeEventListener('change', closeIfWide);
  }, [menuOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // After the close commits (the Drawer's cleanup has already sent focus to the hidden Menu IconButton),
  // focus the current link in the bar that is now on screen, or else the brand.
  useEffect(() => {
    if (menuOpen || !refocusAfterWiden.current) return;
    refocusAfterWiden.current = false;
    (barRef.current?.querySelector<HTMLElement>('nav [aria-current]') ?? barRef.current?.querySelector<HTMLElement>('a[href]'))?.focus();
  }, [menuOpen]);

  // A link or a Button in the menu closes it. A Button that opens its own menu (aria-haspopup) does not.
  const closeOnChoice = (e: React.MouseEvent<HTMLDivElement>) => {
    const choice = (e.target as Element).closest?.('a[href], button');
    if (choice && e.currentTarget.contains(choice) && !choice.hasAttribute('aria-haspopup')) setMenuOpen(false);
  };

  const list = (items: SiteHeaderLink[], vertical: boolean, roll = false) => (
    <ul className={`m-0 flex list-none p-0 ${vertical ? 'flex-col gap-0.5' : 'flex-wrap items-center gap-x-1 gap-y-0.5'}`}>
      {items.map((link) => (
        <li key={link.href + link.label}>
          <a
            href={link.href}
            aria-current={link.current ? 'page' : undefined}
            className={`block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 ${
              vertical ? 'px-3 py-2.5 text-body1' : 'px-2 py-1.5 text-body2'
            } ${link.current ? 'bg-background-accent100 text-fg-primary' : 'text-fg-secondary hover:text-fg-primary'} ${roll ? 'group/roll ' : ''}${focusRing}${
              !vertical && followTone ? ` ${FOLLOW_TONE}` : ''
            }`}
          >
            {roll ? <RollText text={link.label} /> : link.label}
          </a>
        </li>
      ))}
    </ul>
  );

  const linkList = (vertical: boolean) => (
    <nav
      aria-label="Main"
      className={vertical ? '' : linksAlign === 'center' ? 'hidden min-w-0 md:flex md:justify-center' : 'hidden min-w-0 flex-1 md:block'}
    >
      {list(links, vertical, !vertical && linkMotion === 'roll')}
    </nav>
  );

  // Without followTone the class string is the released one
  const barClass = !followTone
    ? SURFACE_CLASS[surface]
    : `${
        surface === 'clear-until-scrolled'
          ? SURFACE_CLASS[surface].replace(CLEAR_UNTIL_SCROLLED_TRANSITION, 'transition-[background-color,border-color,backdrop-filter,color]')
          : `${SURFACE_CLASS[surface]} ${FOLLOW_TONE}`
      }${toneDark ? ' dark' : ''}`;

  // The Drawer is a sibling of the header: a sticky header is a stacking context, and the panel must sit above the page
  return (
    <>
      <header
        ref={barRef}
        className={barClass}
        data-scrolled={surface === 'clear-until-scrolled' ? String(scrolled) : undefined}
        data-first-read={surface === 'clear-until-scrolled' ? String(firstRead) : undefined}
      >
        <a
          href={`#${mainId}`}
          className={`sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[var(--os-z-tooltip)] focus:rounded-control focus:bg-background-elevated focus:px-3 focus:py-2 focus:text-body2 focus:text-fg-primary focus:shadow-overlay ${focusRing}`}
        >
          {skipLabel}
        </a>
        {/* Below md the bar starts 8px in, because the Menu IconButton has its own 4px padding. With no menu the brand starts 16px in, as the `nav` row and the end of the bar do. */}
        <div className={`mx-auto flex w-full max-w-page-wide items-center gap-2 py-2 ${hasMenu ? 'pl-2' : 'pl-4'} pr-4 md:gap-4 md:px-xxlarge`}>
          {hasMenu && (
            <div className="shrink-0 md:hidden">
              <IconButton
                color="iconOnly"
                state="enabled"
                size="medium"
                icon={Menu}
                ariaLabel={menuLabel}
                aria-expanded={menuOpen}
                aria-controls={drawerId}
                onClick={() => setMenuOpen(true)}
              />
            </div>
          )}
          {linksAlign === 'center' ? (
            // The brand and the actions share the free space equally from md, so the links sit in the true middle
            <div className="flex shrink-0 md:flex-1">
              <SiteBrandLink brand={brand} />
            </div>
          ) : (
            <SiteBrandLink brand={brand} />
          )}
          {/* Not while the menu is open, so the links and actions are mounted once. menuOpen is true only below md. */}
          {!menuOpen && links.length > 0 && linkList(false)}
          <div className={`ml-auto flex shrink-0 items-center gap-2${linksAlign === 'center' ? ' md:flex-1 md:justify-end' : ''}`}>
            {actions && !menuOpen && <div className="hidden items-center gap-2 md:flex">{actions}</div>}
            {phoneAction}
          </div>
        </div>
        {nav && <div className="mx-auto w-full max-w-page-wide px-4 pb-2 md:px-xxlarge">{nav}</div>}
      </header>
      {hasMenu && (
        <Drawer id={drawerId} isOpen={menuOpen} onClose={() => setMenuOpen(false)} aria-label={menuLabel} side="start" size="small">
          <div onClick={closeOnChoice} className="flex flex-col gap-4">
            {(links.length > 0 || !sectionLinks?.links.length) && linkList(true)}
            {sectionLinks && sectionLinks.links.length > 0 && (
              <nav aria-labelledby={sectionTitleId}>
                <h2 id={sectionTitleId} className="px-3 pb-1 text-caption text-fg-secondary">
                  {sectionLinks.title}
                </h2>
                {list(sectionLinks.links, true)}
              </nav>
            )}
            {actions && <div className="flex flex-col items-start gap-2">{actions}</div>}
          </div>
        </Drawer>
      )}
    </>
  );
}

export { SiteHeader };
