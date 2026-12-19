'use client';
import React, { useContext } from 'react';
import IconSlot, { type IconSource } from './iconSlot';
import { TabsContainerContext, TabsFillContext, TabsLayoutContext } from './tabsContainer';
import { segmentIdleClasses, segmentItemClasses, segmentSelectedClasses, segmentSizes } from './slidingIndicator';

type RouterLike = {
  push: (url: string) => void;
};

type TabProps = {
  label: string;
  secondLabel?: string;
  href?: string;
  isSelected: boolean;
  onClickTab: () => void;
  onClickActionIcon?: any;
  /** A Lucide icon name, or an icon component or element. With a component or an element only that icon is bundled. */
  decoIcon?: IconSource;
  actionIcon?: string;
  router?: RouterLike;
  size?: 'medium' | 'small' | 'tiny';
  /** The tab's id, for a `TabPanel`'s `labelledBy` */
  id?: string;
  /** The id of the `TabPanel` this tab shows (`aria-controls`) */
  controls?: string;
};

export default function Tab({
  label,
  secondLabel,
  href,
  isSelected,
  onClickTab,
  onClickActionIcon,
  decoIcon,
  actionIcon,
  router,
  size = 'medium',
  id,
  controls,
}: TabProps) {
  const inContainer = useContext(TabsContainerContext);
  const fill = useContext(TabsFillContext);
  // In a side container the tabs are a column from md: full width, labels wrap and start left
  const side = useContext(TabsLayoutContext) === 'side';

  const handleClick = () => {
    onClickTab();
    if (href && router) {
      router.push(href);
    }
  };

  const sizeClasses = segmentSizes[size];

  // Inside a TabsContainer the container's sliding pill is the selected background
  const selectedClasses = inContainer
    ? segmentSelectedClasses
    : `bg-primary-dark ${segmentSelectedClasses}`;

  return (
    <div
      data-tab-selected={isSelected}
      role="tab"
      id={id}
      aria-controls={controls}
      aria-selected={isSelected}
      // Inside a container only the selected tab is in the Tab order; arrow keys move between tabs
      tabIndex={inContainer && !isSelected ? -1 : 0}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleClick();
        }
      }}
      className={segmentItemClasses(
        fill,
        side ? `${sizeClasses.tab} md:w-full` : sizeClasses.tab,
        isSelected ? selectedClasses : segmentIdleClasses,
      )}
      onClick={handleClick}
    >
      <IconSlot icon={decoIcon} className={sizeClasses.icon} />
      <div className={`flex flex-col text-center ${sizeClasses.label}${side ? ' md:text-left' : ''}`}>
        <span className={side ? 'whitespace-nowrap md:whitespace-normal' : 'whitespace-nowrap'}>
          {label}
        </span>
        {secondLabel && (
          <span className={`whitespace-nowrap opacity-70 ${sizeClasses.secondLabel}${side ? ' md:whitespace-normal' : ''}`}>
            {secondLabel}
          </span>
        )}
      </div>
      {actionIcon && (
        <span
          onClick={(e) => {
            // Don't also select the tab
            e.stopPropagation();
            onClickActionIcon?.(e);
          }}
          className="cursor-pointer"
        >
          <IconSlot icon={actionIcon} className={sizeClasses.icon} />
        </span>
      )}
    </div>
  );
}