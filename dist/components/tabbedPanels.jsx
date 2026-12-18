'use client';
import React from 'react';
import TabsContainer from './tabsContainer';
import Tab from './tab';
import TabPanel from './tabPanel';
var roots = {
    top: 'flex flex-col gap-large',
    side: 'grid gap-large md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:items-start',
};
/**
 * Tabs with their panels, for a few steps or areas of a product. Every panel is in the page and
 * only the selected one shows. It is controlled: pass `selected` and `onSelect`.
 * To play the steps by themselves, drive it from `useAutoAdvance` and spread its `holdProps` here.
 */
export default function TabbedPanels(_a) {
    var id = _a.id, items = _a.items, selected = _a.selected, onSelect = _a.onSelect, _b = _a.layout, layout = _b === void 0 ? 'top' : _b, _c = _a.size, size = _c === void 0 ? 'small' : _c, ariaLabel = _a["aria-label"], ariaLabelledBy = _a["aria-labelledby"], onPointerEnter = _a.onPointerEnter, onPointerLeave = _a.onPointerLeave, onFocus = _a.onFocus, onBlur = _a.onBlur;
    return (<div className={roots[layout]} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave} onFocus={onFocus} onBlur={onBlur}>
      <TabsContainer layout={layout === 'side' ? 'side' : 'row'} aria-label={ariaLabel} aria-labelledby={ariaLabelledBy}>
        {items.map(function (item) { return (<Tab key={item.id} id={"".concat(id, "-").concat(item.id, "-tab")} controls={"".concat(id, "-").concat(item.id, "-panel")} label={item.label} secondLabel={item.secondLabel} decoIcon={item.decoIcon} size={size} isSelected={item.id === selected} onClickTab={function () { return onSelect(item.id); }}/>); })}
      </TabsContainer>
      <div className="min-w-0">
        {items.map(function (item) { return (<TabPanel key={item.id} id={"".concat(id, "-").concat(item.id, "-panel")} labelledBy={"".concat(id, "-").concat(item.id, "-tab")} selected={item.id === selected}>
            {item.panel}
          </TabPanel>); })}
      </div>
    </div>);
}
export { TabbedPanels };
