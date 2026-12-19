'use client';
import React, { createContext, useSyncExternalStore } from 'react';
import { SlidingPill, segmentTrackClasses, segmentTrackStyle, useSlidingIndicator } from './slidingIndicator';

interface TabsContainerProps {
  children: React.ReactNode;
  /** The container is as wide as its parent and every tab takes an equal share, label centered. */
  fill?: boolean;
  /** Names the tablist */
  'aria-label'?: string;
  /** The id of the heading that names the tablist */
  'aria-labelledby'?: string;
  /** `top`: a row of tabs above its panels. `side`: a column of tabs from md, beside its panels, and a row that scrolls on a phone. Arrow Up and Down also move, and from md the tablist says it is vertical. */
  layout?: 'top' | 'side';
}

// Side tabs are a column from md, so screen readers hear a vertical list there and a row below it
const WIDE = '(min-width: 768px)';
const subscribeWide = (onChange: () => void) => {
  const mq = window.matchMedia ? window.matchMedia(WIDE) : null;
  mq?.addEventListener('change', onChange);
  return () => mq?.removeEventListener('change', onChange);
};
const wideInBrowser = () => (window.matchMedia ? window.matchMedia(WIDE).matches : false);
const wideOnServer = () => false;

// Lets a Tab know a container draws its selected background (the sliding pill)
export const TabsContainerContext = createContext(false);
// Lets a Tab know every tab in the container takes an equal share of the width
export const TabsFillContext = createContext(false);
// Lets a Tab know the container stacks its tabs from md
export const TabsLayoutContext: React.Context<'top' | 'side'> = createContext<'top' | 'side'>('top');

export default function TabsContainer({
  children,
  fill = false,
  layout = 'top',
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: TabsContainerProps) {
  const tabCount = React.Children.count(children);
  const { containerRef, indicator } = useSlidingIndicator(children);
  const wide = useSyncExternalStore(subscribeWide, wideInBrowser, wideOnServer);

  return (
    <TabsContainerContext.Provider value={true}>
      <TabsFillContext.Provider value={fill}>
      <TabsLayoutContext.Provider value={layout}>
      <div
        ref={containerRef}
        role="tablist"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-orientation={layout === 'side' && wide ? 'vertical' : undefined}
        onKeyDown={(e) => {
          // Arrow keys move focus to the next tab and select it
          const tabs = Array.from(containerRef.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []);
          const current = tabs.indexOf(document.activeElement as HTMLElement);
          if (current === -1) return;
          const forward = Math.min(current + 1, tabs.length - 1);
          const back = Math.max(current - 1, 0);
          const next = {
            ArrowRight: forward,
            ArrowLeft: back,
            Home: 0,
            End: tabs.length - 1,
            // Side tabs are a column from md and a row on a phone, so all four arrows move
            ...(layout === 'side' ? { ArrowDown: forward, ArrowUp: back } : {}),
          }[e.key];
          if (next === undefined) return;
          e.preventDefault();
          tabs[next].focus();
          tabs[next].click();
        }}
        className={segmentTrackClasses(fill, tabCount > 0) + (layout === 'side' ? ' md:flex-col md:overflow-x-visible md:w-full' : '')}
        style={segmentTrackStyle}
      >
        <SlidingPill indicator={indicator} />
        {children}
      </div>
      </TabsLayoutContext.Provider>
      </TabsFillContext.Provider>
    </TabsContainerContext.Provider>
  );
}
