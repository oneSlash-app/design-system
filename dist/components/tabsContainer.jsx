'use client';
import React, { createContext } from 'react';
import { SlidingPill, segmentTrackClasses, segmentTrackStyle, useSlidingIndicator } from './slidingIndicator';
// Lets a Tab know a container draws its selected background (the sliding pill)
export var TabsContainerContext = createContext(false);
// Lets a Tab know every tab in the container takes an equal share of the width
export var TabsFillContext = createContext(false);
export default function TabsContainer(_a) {
    var children = _a.children, _b = _a.fill, fill = _b === void 0 ? false : _b, ariaLabel = _a["aria-label"], ariaLabelledBy = _a["aria-labelledby"];
    var tabCount = React.Children.count(children);
    var _c = useSlidingIndicator(children), containerRef = _c.containerRef, indicator = _c.indicator;
    return (<TabsContainerContext.Provider value={true}>
      <TabsFillContext.Provider value={fill}>
      <div ref={containerRef} role="tablist" aria-label={ariaLabel} aria-labelledby={ariaLabelledBy} onKeyDown={function (e) {
            var _a, _b;
            // Arrow keys move focus to the next tab and select it
            var tabs = Array.from((_b = (_a = containerRef.current) === null || _a === void 0 ? void 0 : _a.querySelectorAll('[role="tab"]')) !== null && _b !== void 0 ? _b : []);
            var current = tabs.indexOf(document.activeElement);
            if (current === -1)
                return;
            var next = {
                ArrowRight: Math.min(current + 1, tabs.length - 1),
                ArrowLeft: Math.max(current - 1, 0),
                Home: 0,
                End: tabs.length - 1,
            }[e.key];
            if (next === undefined)
                return;
            e.preventDefault();
            tabs[next].focus();
            tabs[next].click();
        }} className={segmentTrackClasses(fill, tabCount > 0)} style={segmentTrackStyle}>
        <SlidingPill indicator={indicator}/>
        {children}
      </div>
      </TabsFillContext.Provider>
    </TabsContainerContext.Provider>);
}
