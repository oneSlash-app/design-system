'use client';
import React, { useContext } from 'react';
import IconSlot from './iconSlot';
import { TabsContainerContext, TabsFillContext, TabsLayoutContext } from './tabsContainer';
import { segmentIdleClasses, segmentItemClasses, segmentSelectedClasses, segmentSizes } from './slidingIndicator';
export default function Tab(_a) {
    var label = _a.label, secondLabel = _a.secondLabel, href = _a.href, isSelected = _a.isSelected, onClickTab = _a.onClickTab, onClickActionIcon = _a.onClickActionIcon, decoIcon = _a.decoIcon, actionIcon = _a.actionIcon, router = _a.router, _b = _a.size, size = _b === void 0 ? 'medium' : _b, id = _a.id, controls = _a.controls;
    var inContainer = useContext(TabsContainerContext);
    var fill = useContext(TabsFillContext);
    // In a side container the tabs are a column from md: full width, labels wrap and start left
    var side = useContext(TabsLayoutContext) === 'side';
    var handleClick = function () {
        onClickTab();
        if (href && router) {
            router.push(href);
        }
    };
    var sizeClasses = segmentSizes[size];
    // Inside a TabsContainer the container's sliding pill is the selected background
    var selectedClasses = inContainer
        ? segmentSelectedClasses
        : "bg-primary-dark ".concat(segmentSelectedClasses);
    return (<div data-tab-selected={isSelected} role="tab" id={id} aria-controls={controls} aria-selected={isSelected} 
    // Inside a container only the selected tab is in the Tab order; arrow keys move between tabs
    tabIndex={inContainer && !isSelected ? -1 : 0} onKeyDown={function (e) {
            if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                handleClick();
            }
        }} className={segmentItemClasses(fill, side ? "".concat(sizeClasses.tab, " md:w-full") : sizeClasses.tab, isSelected ? selectedClasses : segmentIdleClasses)} onClick={handleClick}>
      <IconSlot icon={decoIcon} className={sizeClasses.icon}/>
      <div className={"flex flex-col text-center ".concat(sizeClasses.label).concat(side ? ' md:text-left' : '')}>
        <span className={side ? 'whitespace-nowrap md:whitespace-normal' : 'whitespace-nowrap'}>
          {label}
        </span>
        {secondLabel && (<span className={"whitespace-nowrap opacity-70 ".concat(sizeClasses.secondLabel).concat(side ? ' md:whitespace-normal' : '')}>
            {secondLabel}
          </span>)}
      </div>
      {actionIcon && (<span onClick={function (e) {
                // Don't also select the tab
                e.stopPropagation();
                onClickActionIcon === null || onClickActionIcon === void 0 ? void 0 : onClickActionIcon(e);
            }} className="cursor-pointer">
          <IconSlot icon={actionIcon} className={sizeClasses.icon}/>
        </span>)}
    </div>);
}
