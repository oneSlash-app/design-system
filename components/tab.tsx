'use client';
import React, { useContext } from 'react';
import IconSlot from './iconSlot';
import { TabsContainerContext, TabsFillContext } from './tabsContainer';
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
  decoIcon?: string;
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
        sizeClasses.tab,
        isSelected ? selectedClasses : segmentIdleClasses,
      )}
      onClick={handleClick}
    >
      <IconSlot icon={decoIcon} className={sizeClasses.icon} />
      <div className={`flex flex-col text-center ${sizeClasses.label}`}>
        <span className="whitespace-nowrap">
          {label}
        </span>
        {secondLabel && (
          <span className={`whitespace-nowrap opacity-70 ${sizeClasses.secondLabel}`}>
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