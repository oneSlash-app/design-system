import React from 'react';
interface LoadMoreProps {
    /** On the Button, so a page can point at it or move focus to it. Name it `<thing>-more`. */
    id: string;
    /** The Button's name, in Title Case: "Show Earlier Messages". It stays while loading. */
    label: string;
    /** Asks the app for the next page. A press always calls it, even after a failure. */
    onLoad: () => void;
    /** The page is on its way. The Button keeps its label, shows a spinner and stays focusable, and ignores presses. */
    loading?: boolean;
    /** The last load failed. With `auto`, the part stops loading by itself and leaves it to a press. Say what went wrong in text next to it, and change the label to "Try Again". */
    failed?: boolean;
    /** Calls `onLoad` when the part scrolls into view, and again only after `loading` has gone true and back to false.
     * It uses the part's own `IntersectionObserver`; where there is none, it is only a Button. */
    auto?: boolean;
    /** Which end of the list the part sits at. With `top`, the rows in view stay where they are when a page is added above them. Default `bottom`. */
    edge?: 'top' | 'bottom';
}
export default function LoadMore({ id, label, onLoad, loading, failed, auto, edge }: LoadMoreProps): React.JSX.Element;
export { LoadMore };
