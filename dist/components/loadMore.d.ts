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
    /** The last load failed. With `auto`, the part stops loading by itself and leaves it to a press. Say what went wrong in `failedText`, and change the label to "Try Again". Keep both while the next try loads. */
    failed?: boolean;
    /**
     * One line under the Button while `failed` is true, such as "Earlier messages could not load." Default none.
     * It is inside the part, so at the top edge the first row still comes right after the part. When the line appears
     * the rows move down by its height, so the Button stays in view. Nothing moves on the next press, or when the rows
     * arrive and the line goes. The part does not announce it: say it in a live region too.
     */
    failedText?: string;
    /** Calls `onLoad` when the part scrolls into view, and again only after `loading` has gone true and back to false.
     * It uses the part's own `IntersectionObserver`; where there is none, it is only a Button. */
    auto?: boolean;
    /**
     * Which end of the list the part sits at. With `top`, the rows in view stay where they are when a page is added above
     * them. A load that ends with `failed` true is not held, so "Try Again" stays in view. Default `bottom`.
     */
    edge?: 'top' | 'bottom';
}
/**
 * One small Button at the end of a list that has more. The app unmounts it when nothing is left. A load that
 * returns no rows means nothing is left: the app should remove the part then, or `auto` asks again after every load.
 */
export default function LoadMore({ id, label, onLoad, loading, failed, failedText, auto, edge }: LoadMoreProps): React.JSX.Element;
export { LoadMore };
