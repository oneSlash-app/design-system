'use client';
import React, { useEffect, useRef } from 'react';
import TabsContainer from './tabsContainer';
import Tab from './tab';
import TabPanel from './tabPanel';
import { usePages } from '../internal/pages';
const roots = {
    top: 'flex flex-col gap-large',
    side: 'grid gap-large md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:items-start',
};
// The panels of a top row. One slides in from the side of its tab when a person picks it, and follows a finger. When the
// steps play by themselves, they swap.
function Slides({ index, count, onStep, children }) {
    const view = useRef(null);
    // The id of the panel a person picked last. The tabs are clicked by the keys too.
    const picked = useRef(null);
    useEffect(() => {
        const root = view.current?.parentElement;
        const onClick = (e) => {
            picked.current = e.target.closest('[role="tab"]')?.getAttribute('aria-controls') ?? null;
        };
        root?.addEventListener('click', onClick);
        return () => root?.removeEventListener('click', onClick);
    }, []);
    usePages({
        index,
        count,
        view: () => view.current,
        page: (i) => view.current?.children[i] ?? null,
        onStep: (to) => {
            picked.current = view.current?.children[to].id ?? null;
            onStep(to);
        },
        slides: () => {
            const by = picked.current;
            picked.current = null;
            return !!by && view.current?.children[index].id === by;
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
export default function TabbedPanels({ id, items, selected, onSelect, layout = 'top', size = 'small', 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, onPointerEnter, onPointerLeave, onFocus, onBlur, }) {
    const panels = items.map((item) => (<TabPanel key={item.id} id={`${id}-${item.id}-panel`} labelledBy={`${id}-${item.id}-tab`} selected={item.id === selected}>
      {item.panel}
    </TabPanel>));
    return (<div className={roots[layout]} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave} onFocus={onFocus} onBlur={onBlur}>
      <TabsContainer layout={layout} aria-label={ariaLabel} aria-labelledby={ariaLabelledBy}>
        {items.map((item) => (<Tab key={item.id} id={`${id}-${item.id}-tab`} controls={`${id}-${item.id}-panel`} label={item.label} secondLabel={item.secondLabel} decoIcon={item.decoIcon} size={size} isSelected={item.id === selected} onClickTab={() => onSelect(item.id)}/>))}
      </TabsContainer>
      {layout === 'top' ? (<Slides index={items.findIndex((item) => item.id === selected)} count={items.length} onStep={(to) => onSelect(items[to].id)}>
          {panels}
        </Slides>) : (<div className="min-w-0">{panels}</div>)}
    </div>);
}
export { TabbedPanels };
