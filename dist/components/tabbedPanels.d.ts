import React from 'react';
import type { IconSource } from './iconSlot';
import type { AutoAdvanceHold } from './useAutoAdvance';
export interface TabbedPanelsItem {
    /** Unique among the items. Makes the tab id `${id}-${item.id}-tab` and the panel id `${id}-${item.id}-panel`. */
    id: string;
    label: string;
    secondLabel?: string;
    /** A Lucide icon name, or an icon component or element. With a component or an element only that icon is bundled. */
    decoIcon?: IconSource;
    panel: React.ReactNode;
}
export interface TabbedPanelsProps extends Partial<AutoAdvanceHold> {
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
/**
 * Tabs with their panels, for a few steps or areas of a product. Every panel is in the page and
 * only the selected one shows. With `layout="top"` the panel slides toward the tab picked and can be swiped.
 * It is controlled: pass `selected` and `onSelect`.
 * To play the steps by themselves, drive it from `useAutoAdvance` and spread its `holdProps` here.
 */
export default function TabbedPanels({ id, items, selected, onSelect, layout, size, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, onPointerEnter, onPointerLeave, onFocus, onBlur, }: TabbedPanelsProps): React.JSX.Element;
export { TabbedPanels };
