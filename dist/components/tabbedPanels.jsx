'use client';
import React, { useEffect, useRef } from 'react';
import TabsContainer from './tabsContainer';
import Tab from './tab';
import TabPanel from './tabPanel';
import { usePages } from '../internal/pages';
var roots = {
    top: 'flex flex-col gap-large',
    side: 'grid gap-large md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:items-start',
};
// The panels of a top row. One slides in from the side of its tab when a person picks it, and follows a finger. When the
// steps play by themselves, they swap.
function Slides(_a) {
    var index = _a.index, count = _a.count, onStep = _a.onStep, children = _a.children;
    var view = useRef(null);
    // The id of the panel a person picked last. The tabs are clicked by the keys too.
    var picked = useRef(null);
    useEffect(function () {
        var _a;
        var root = (_a = view.current) === null || _a === void 0 ? void 0 : _a.parentElement;
        var onClick = function (e) {
            var _a, _b;
            picked.current = (_b = (_a = e.target.closest('[role="tab"]')) === null || _a === void 0 ? void 0 : _a.getAttribute('aria-controls')) !== null && _b !== void 0 ? _b : null;
        };
        root === null || root === void 0 ? void 0 : root.addEventListener('click', onClick);
        return function () { return root === null || root === void 0 ? void 0 : root.removeEventListener('click', onClick); };
    }, []);
    usePages({
        index: index,
        count: count,
        view: function () { return view.current; },
        page: function (i) { var _a, _b; return (_b = (_a = view.current) === null || _a === void 0 ? void 0 : _a.children[i]) !== null && _b !== void 0 ? _b : null; },
        onStep: function (to) {
            var _a, _b;
            picked.current = (_b = (_a = view.current) === null || _a === void 0 ? void 0 : _a.children[to].id) !== null && _b !== void 0 ? _b : null;
            onStep(to);
        },
        slides: function () {
            var _a;
            var by = picked.current;
            picked.current = null;
            return !!by && ((_a = view.current) === null || _a === void 0 ? void 0 : _a.children[index].id) === by;
        },
        hides: true,
    });
    return <div ref={view} className="min-w-0 touch-pan-y touch-pinch-zoom">{children}</div>;
}
/**
 * Tabs with their panels, for a few steps or areas of a product. Every panel is in the page and
 * only the selected one shows. With `layout="top"` the panel slides toward the tab picked and can be swiped.
 * It is controlled: pass `selected` and `onSelect`.
 * To play the steps by themselves, drive it from `useAutoAdvance` and spread its `holdProps` here.
 */
export default function TabbedPanels(_a) {
    var id = _a.id, items = _a.items, selected = _a.selected, onSelect = _a.onSelect, _b = _a.layout, layout = _b === void 0 ? 'top' : _b, _c = _a.size, size = _c === void 0 ? 'small' : _c, ariaLabel = _a["aria-label"], ariaLabelledBy = _a["aria-labelledby"], onPointerEnter = _a.onPointerEnter, onPointerLeave = _a.onPointerLeave, onFocus = _a.onFocus, onBlur = _a.onBlur;
    var panels = items.map(function (item) { return (<TabPanel key={item.id} id={"".concat(id, "-").concat(item.id, "-panel")} labelledBy={"".concat(id, "-").concat(item.id, "-tab")} selected={item.id === selected}>
      {item.panel}
    </TabPanel>); });
    return (<div className={roots[layout]} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave} onFocus={onFocus} onBlur={onBlur}>
      <TabsContainer layout={layout} aria-label={ariaLabel} aria-labelledby={ariaLabelledBy}>
        {items.map(function (item) { return (<Tab key={item.id} id={"".concat(id, "-").concat(item.id, "-tab")} controls={"".concat(id, "-").concat(item.id, "-panel")} label={item.label} secondLabel={item.secondLabel} decoIcon={item.decoIcon} size={size} isSelected={item.id === selected} onClickTab={function () { return onSelect(item.id); }}/>); })}
      </TabsContainer>
      {layout === 'top' ? (<Slides index={items.findIndex(function (item) { return item.id === selected; })} count={items.length} onStep={function (to) { return onSelect(items[to].id); }}>
          {panels}
        </Slides>) : (<div className="min-w-0">{panels}</div>)}
    </div>);
}
export { TabbedPanels };
