'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import Button from './button';
// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// The nearest ancestor that really scrolls up and down, or the page
const scrollParent = (from) => {
    for (let el = from?.parentElement; el; el = el.parentElement) {
        if (/auto|scroll|overlay/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight)
            return el;
    }
    return document.scrollingElement ?? null;
};
// Moves the scroll by how far the row has moved on screen since `top`, so it is back where it was
const holdRow = (row, top) => {
    if (!row.isConnected)
        return;
    const moved = row.getBoundingClientRect().top - top;
    const parent = moved ? scrollParent(row) : null;
    if (parent)
        parent.scrollTop += moved;
};
/**
 * One small Button at the end of a list that has more. The app unmounts it when nothing is left. A load that
 * returns no rows means nothing is left: the app should remove the part then, or `auto` asks again after every load.
 */
export default function LoadMore({ id, label, onLoad, loading = false, failed = false, failedText, auto = false, edge = 'bottom' }) {
    const root = useRef(null);
    // What the observer needs to read when it fires, without restarting it on every render
    const latest = useRef({ auto, loading, failed, onLoad });
    const inView = useRef(false);
    // Off from the moment onLoad is called until a load has gone true and back to false
    const armed = useRef(true);
    const wasLoading = useRef(loading);
    const observer = useRef(null);
    const loadIfDue = () => {
        const now = latest.current;
        if (!now.auto || !armed.current || !inView.current || now.loading || now.failed)
            return;
        armed.current = false;
        now.onLoad();
    };
    useEffect(() => {
        latest.current = { auto, loading, failed, onLoad };
        // A load that has finished: the next one may be called. Whether the part is still in view (a short list) is
        // not known until the observer looks again, because the rows and the scroll have just changed. Observing
        // again makes it report at once.
        if (wasLoading.current && !loading) {
            armed.current = true;
            inView.current = false;
            if (observer.current && root.current) {
                observer.current.unobserve(root.current);
                observer.current.observe(root.current);
            }
        }
        wasLoading.current = loading;
        loadIfDue();
    });
    useEffect(() => {
        const el = root.current;
        if (!auto || !el || typeof IntersectionObserver === 'undefined')
            return;
        const io = new IntersectionObserver((entries) => {
            inView.current = entries[entries.length - 1].isIntersecting;
            loadIfDue();
        });
        observer.current = io;
        io.observe(el);
        return () => {
            io.disconnect();
            observer.current = null;
            inView.current = false;
        };
    }, [auto]);
    // At the top edge, a page added above pushes the rows down. The first row below the part is the anchor: its place
    // on screen is read just before the commit that adds the page (in render, where the DOM is still the old one,
    // and when the part is removed with the page) and the scroll moves by how far it has been pushed. A person who
    // scrolled during the load keeps their place, and rows added at the other end do not count. A load that ends with
    // `failed` adds no page, only the line under the Button: holding then would scroll the Button out of view, so
    // the rows move down by the line instead.
    const holding = useRef(false);
    const held = useRef(null);
    const snapshot = () => {
        const row = root.current?.nextElementSibling;
        held.current = row ? { row, top: row.getBoundingClientRect().top } : null;
    };
    if (holding.current)
        snapshot();
    useIsomorphicLayoutEffect(() => {
        const now = edge === 'top' && loading;
        if (holding.current && !now && held.current && !failed)
            holdRow(held.current.row, held.current.top);
        holding.current = now;
        if (now && !held.current)
            snapshot();
        if (!now)
            held.current = null;
    }, [loading, edge]);
    // Removed in the commit that adds the last page: the page is not in the DOM yet, so read the row now and
    // move the scroll once the commit is done, before anything is painted.
    useIsomorphicLayoutEffect(() => () => {
        const at = held.current;
        if (!holding.current || !at || !at.row.isConnected)
            return;
        const top = at.row.getBoundingClientRect().top;
        queueMicrotask(() => holdRow(at.row, top));
    }, []);
    const line = failed && failedText ? failedText : null;
    return (<div ref={root} className={line ? 'flex flex-col items-center gap-1 py-1' : 'flex justify-center py-1'}>
      <Button id={id} size="small" type="tertiary" state="enabled" label={label} loading={loading} onClickButton={() => onLoad()}/>
      {line && <p className="text-center text-body2 text-fg-primary">{line}</p>}
    </div>);
}
export { LoadMore };
