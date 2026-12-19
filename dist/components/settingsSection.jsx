'use client';
import React, { useEffect, useId, useRef } from 'react';
import Heading from './heading';
// A hairline, a title, a description and then the controls. Reads as one block, so it never splits.
export default function SettingsSection({ title, description, children, tone = 'default', id, level = 2 }) {
    const generated = useId();
    const titleId = id ? `${id}-title` : generated;
    const danger = tone === 'danger';
    return (<section id={id} aria-labelledby={titleId} className={`flex flex-col gap-large border-t pt-large ${danger ? 'border-error-main' : 'border-misc-divider'}`}>
      <div className="flex flex-col gap-small">
        <Heading level={level} id={titleId} color={danger ? 'danger' : 'default'}>
          {title}
        </Heading>
        {description && <p className="text-body2 text-fg-secondary">{description}</p>}
      </div>
      <div className="flex flex-col gap-medium">{children}</div>
    </section>);
}
// Sections in one column, two from md up. A grid, so a section is never cut across columns.
export function SettingsColumns({ children }) {
    return <div className="grid grid-cols-1 items-start gap-xlarge md:grid-cols-2">{children}</div>;
}
// A side nav beside its content from md up. On a phone the nav is the page and an item opens its content, so only one shows at a time.
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const isHidden = (el) => !el || getComputedStyle(el).display === 'none';
// Written out whole so the app's Tailwind finds them
const navColumns = {
    narrow: 'md:grid-cols-[16rem_minmax(0,1fr)]',
    wide: 'md:grid-cols-[22rem_minmax(0,1fr)]',
};
// Below md a list of rows is the screen on its own: no divider beside nothing, and no row marked open while nothing is open
const listOnPhone = 'max-md:[&>nav]:border-r-0 max-md:[&_[aria-current]:not([aria-current=false])]:bg-transparent max-md:[&_[aria-current]:not([aria-current=false])_*]:bg-transparent max-md:[&_[aria-current]:not([aria-current=false])_*]:text-fg-primary';
export function SettingsLayout({ nav, children, showContent, back, navWidth = 'narrow' }) {
    const navRef = useRef(null);
    const contentRef = useRef(null);
    const prev = useRef(showContent);
    // On a phone one side hides the other, and the focused control goes with it. Move focus to the side that shows:
    // the back Button (or the first control) when the content opens, the open item when the nav returns.
    // From md up both sides show, so focus stays where it is.
    useEffect(() => {
        // Compare with the last value, not a first-run flag: StrictMode runs the effect twice on mount.
        if (prev.current === showContent)
            return;
        prev.current = showContent;
        if (showContent && isHidden(navRef.current)) {
            contentRef.current?.querySelector(FOCUSABLE)?.focus();
        }
        else if (!showContent && isHidden(contentRef.current)) {
            const items = navRef.current;
            (items?.querySelector('[aria-current]') ?? items?.querySelector(FOCUSABLE))?.focus();
        }
    }, [showContent]);
    return (<div className={`grid grid-cols-1 items-start gap-xlarge ${navColumns[navWidth]}`}>
      <div ref={navRef} className={`${showContent ? 'hidden md:block' : 'block'}${navWidth === 'wide' ? ` ${listOnPhone}` : ''}`}>{nav}</div>
      <div ref={contentRef} className={`flex-col gap-large ${showContent ? 'flex' : 'hidden md:flex'}`}>
        {back && <div className="md:hidden">{back}</div>}
        {children}
      </div>
    </div>);
}
export { SettingsSection };
