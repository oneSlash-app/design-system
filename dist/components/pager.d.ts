import React from 'react';
export interface PagerProps {
    /** The page shown, counted from 0 */
    index: number;
    /** Called once, when a swipe is let go. Keep `index` to refuse: the page goes back. */
    onIndexChange: (index: number) => void;
    count: number;
    /** Names a page. With its place it is read out when the page changes: 'Field Notes, 3 of 4'. */
    getLabel: (index: number) => string;
    /** Draws a page. It is called for the page shown, and for the one beside it while they move. */
    renderPage: (index: number) => React.ReactNode;
}
/**
 * Things side by side: projects, months, steps, records. A page follows a finger or a pen, and slides when `index` changes.
 * It draws no buttons: put Previous and Next outside it, so they stay still and keep focus. Give a box in a page that scrolls
 * up and down the class `touch-pan-y`, or a swipe that starts on it does nothing.
 */
export default function Pager({ index, onIndexChange, count, getLabel, renderPage }: PagerProps): React.JSX.Element;
export { Pager };
