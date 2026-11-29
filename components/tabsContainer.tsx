'use client';
import React, { createContext } from 'react';
import { SlidingPill, segmentTrackClasses, segmentTrackStyle, useSlidingIndicator } from './slidingIndicator';

interface TabsContainerProps {
  children: React.ReactNode;
  /** The container is as wide as its parent and every tab takes an equal share, label centered. */
  fill?: boolean;
  /** Names the tablist */
  'aria-label'?: string;
  /** The id of the heading that names the tablist */
  'aria-labelledby'?: string;
}

// Lets a Tab know a container draws its selected background (the sliding pill)
export const TabsContainerContext = createContext(false);
// Lets a Tab know every tab in the container takes an equal share of the width
export const TabsFillContext = createContext(false);

export default function TabsContainer({
  children,
  fill = false,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: TabsContainerProps) {
  const tabCount = React.Children.count(children);
  const { containerRef, indicator } = useSlidingIndicator(children);

  return (
    <TabsContainerContext.Provider value={true}>
      <TabsFillContext.Provider value={fill}>
      <div
        ref={containerRef}
        role="tablist"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        onKeyDown={(e) => {
          // Arrow keys move focus to the next tab and select it
          const tabs = Array.from(containerRef.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []);
          const current = tabs.indexOf(document.activeElement as HTMLElement);
          if (current === -1) return;
          const next = {
            ArrowRight: Math.min(current + 1, tabs.length - 1),
            ArrowLeft: Math.max(current - 1, 0),
            Home: 0,
            End: tabs.length - 1,
          }[e.key];
          if (next === undefined) return;
          e.preventDefault();
          tabs[next].focus();
          tabs[next].click();
        }}
        className={segmentTrackClasses(fill, tabCount > 0)}
        style={segmentTrackStyle}
      >
        <SlidingPill indicator={indicator} />
        {children}
      </div>
      </TabsFillContext.Provider>
    </TabsContainerContext.Provider>
  );
}
