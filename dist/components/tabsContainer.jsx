'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import React, { createContext, useSyncExternalStore } from 'react';
import { SlidingPill, segmentTrackClasses, segmentTrackStyle, useSlidingIndicator } from './slidingIndicator';
// Side tabs are a column from md, so screen readers hear a vertical list there and a row below it
var WIDE = '(min-width: 768px)';
var subscribeWide = function (onChange) {
    var mq = window.matchMedia ? window.matchMedia(WIDE) : null;
    mq === null || mq === void 0 ? void 0 : mq.addEventListener('change', onChange);
    return function () { return mq === null || mq === void 0 ? void 0 : mq.removeEventListener('change', onChange); };
};
var wideInBrowser = function () { return (window.matchMedia ? window.matchMedia(WIDE).matches : false); };
var wideOnServer = function () { return false; };
// Lets a Tab know a container draws its selected background (the sliding pill)
export var TabsContainerContext = createContext(false);
// Lets a Tab know every tab in the container takes an equal share of the width
export var TabsFillContext = createContext(false);
// Lets a Tab know the container stacks its tabs from md
export var TabsLayoutContext = createContext('top');
export default function TabsContainer(_a) {
    var children = _a.children, _b = _a.fill, fill = _b === void 0 ? false : _b, _c = _a.layout, layout = _c === void 0 ? 'top' : _c, ariaLabel = _a["aria-label"], ariaLabelledBy = _a["aria-labelledby"];
    var tabCount = React.Children.count(children);
    var _d = useSlidingIndicator(children), containerRef = _d.containerRef, indicator = _d.indicator;
    var wide = useSyncExternalStore(subscribeWide, wideInBrowser, wideOnServer);
    return (<TabsContainerContext.Provider value={true}>
      <TabsFillContext.Provider value={fill}>
      <TabsLayoutContext.Provider value={layout}>
      <div ref={containerRef} role="tablist" aria-label={ariaLabel} aria-labelledby={ariaLabelledBy} aria-orientation={layout === 'side' && wide ? 'vertical' : undefined} onKeyDown={function (e) {
            var _a, _b;
            // Arrow keys move focus to the next tab and select it
            var tabs = Array.from((_b = (_a = containerRef.current) === null || _a === void 0 ? void 0 : _a.querySelectorAll('[role="tab"]')) !== null && _b !== void 0 ? _b : []);
            var current = tabs.indexOf(document.activeElement);
            if (current === -1)
                return;
            var forward = Math.min(current + 1, tabs.length - 1);
            var back = Math.max(current - 1, 0);
            var next = __assign({ ArrowRight: forward, ArrowLeft: back, Home: 0, End: tabs.length - 1 }, (layout === 'side' ? { ArrowDown: forward, ArrowUp: back } : {}))[e.key];
            if (next === undefined)
                return;
            e.preventDefault();
            tabs[next].focus();
            tabs[next].click();
        }} className={segmentTrackClasses(fill, tabCount > 0) + (layout === 'side' ? ' md:flex-col md:overflow-x-visible md:w-full' : '')} style={segmentTrackStyle}>
        <SlidingPill indicator={indicator}/>
        {children}
      </div>
      </TabsLayoutContext.Provider>
      </TabsFillContext.Provider>
    </TabsContainerContext.Provider>);
}
