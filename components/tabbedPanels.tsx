'use client';
import React from 'react';
import TabsContainer from './tabsContainer';
import Tab from './tab';
import TabPanel from './tabPanel';
import type { AutoAdvanceHold } from './useAutoAdvance';

export interface TabbedPanelsItem {
  /** Unique among the items. Makes the tab id `${id}-${item.id}-tab` and the panel id `${id}-${item.id}-panel`. */
  id: string;
  label: string;
  secondLabel?: string;
  decoIcon?: string;
  panel: React.ReactNode;
}

interface TabbedPanelsProps extends Partial<AutoAdvanceHold> {
  /** Starts every tab and panel id */
  id: string;
  items: TabbedPanelsItem[];
  /** The id of the selected item */
  selected: string;
  onSelect: (id: string) => void;
  /** `top`: tabs above the panel. `side`: a column of tabs beside the panel from md, a row above it on a phone. */
  layout?: 'top' | 'side';
  size?: 'medium' | 'small';
  /** Names the tablist */
  'aria-label'?: string;
  /** The id of the heading that names the tablist */
  'aria-labelledby'?: string;
}

const roots = {
  top: 'flex flex-col gap-large',
  side: 'grid gap-large md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:items-start',
};

/**
 * Tabs with their panels, for a few steps or areas of a product. Every panel is in the page and
 * only the selected one shows. It is controlled: pass `selected` and `onSelect`.
 * To play the steps by themselves, drive it from `useAutoAdvance` and spread its `holdProps` here.
 */
export default function TabbedPanels({
  id,
  items,
  selected,
  onSelect,
  layout = 'top',
  size = 'small',
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
}: TabbedPanelsProps) {
  return (
    <div
      className={roots[layout]}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <TabsContainer layout={layout === 'side' ? 'side' : 'row'} aria-label={ariaLabel} aria-labelledby={ariaLabelledBy}>
        {items.map((item) => (
          <Tab
            key={item.id}
            id={`${id}-${item.id}-tab`}
            controls={`${id}-${item.id}-panel`}
            label={item.label}
            secondLabel={item.secondLabel}
            decoIcon={item.decoIcon}
            size={size}
            isSelected={item.id === selected}
            onClickTab={() => onSelect(item.id)}
          />
        ))}
      </TabsContainer>
      <div className="min-w-0">
        {items.map((item) => (
          <TabPanel
            key={item.id}
            id={`${id}-${item.id}-panel`}
            labelledBy={`${id}-${item.id}-tab`}
            selected={item.id === selected}
          >
            {item.panel}
          </TabPanel>
        ))}
      </div>
    </div>
  );
}

export { TabbedPanels };
