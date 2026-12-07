'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import Button from './button';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// The nearest ancestor that really scrolls up and down, or the page
var scrollParent = function (from) {
    var _a;
    for (var el = from === null || from === void 0 ? void 0 : from.parentElement; el; el = el.parentElement) {
        if (/auto|scroll|overlay/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight)
            return el;
    }
    return (_a = document.scrollingElement) !== null && _a !== void 0 ? _a : null;
};
// Moves the scroll by how far the row has moved on screen since `top`, so it is back where it was
var holdRow = function (row, top) {
    if (!row.isConnected)
        return;
    var moved = row.getBoundingClientRect().top - top;
    var parent = moved ? scrollParent(row) : null;
    if (parent)
        parent.scrollTop += moved;
};
/**
 * One small Button at the end of a list that has more. The app unmounts it when nothing is left. A load that
 * returns no rows means nothing is left: the app should remove the part then, or `auto` asks again after every load.
 */
export default function LoadMore(_a) {
    var id = _a.id, label = _a.label, onLoad = _a.onLoad, _b = _a.loading, loading = _b === void 0 ? false : _b, _c = _a.failed, failed = _c === void 0 ? false : _c, failedText = _a.failedText, _d = _a.auto, auto = _d === void 0 ? false : _d, _e = _a.edge, edge = _e === void 0 ? 'bottom' : _e;
    var root = useRef(null);
    // What the observer needs to read when it fires, without restarting it on every render
    var latest = useRef({ auto: auto, loading: loading, failed: failed, onLoad: onLoad });
    var inView = useRef(false);
    // Off from the moment onLoad is called until a load has gone true and back to false
    var armed = useRef(true);
    var wasLoading = useRef(loading);
    var observer = useRef(null);
    var loadIfDue = function () {
        var now = latest.current;
        if (!now.auto || !armed.current || !inView.current || now.loading || now.failed)
            return;
        armed.current = false;
        now.onLoad();
    };
    useEffect(function () {
        latest.current = { auto: auto, loading: loading, failed: failed, onLoad: onLoad };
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
    useEffect(function () {
        var el = root.current;
        if (!auto || !el || typeof IntersectionObserver === 'undefined')
            return;
        var io = new IntersectionObserver(function (entries) {
            inView.current = entries[entries.length - 1].isIntersecting;
            loadIfDue();
        });
        observer.current = io;
        io.observe(el);
        return function () {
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
    var holding = useRef(false);
    var held = useRef(null);
    var snapshot = function () {
        var _a;
        var row = (_a = root.current) === null || _a === void 0 ? void 0 : _a.nextElementSibling;
        held.current = row ? { row: row, top: row.getBoundingClientRect().top } : null;
    };
    if (holding.current)
        snapshot();
    useIsomorphicLayoutEffect(function () {
        var now = edge === 'top' && loading;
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
    useIsomorphicLayoutEffect(function () { return function () {
        var at = held.current;
        if (!holding.current || !at || !at.row.isConnected)
            return;
        var top = at.row.getBoundingClientRect().top;
        queueMicrotask(function () { return holdRow(at.row, top); });
    }; }, []);
    var line = failed && failedText ? failedText : null;
    return (<div ref={root} className={line ? 'flex flex-col items-center gap-1 py-1' : 'flex justify-center py-1'}>
      <Button id={id} size="small" type="tertiary" state="enabled" label={label} loading={loading} onClickButton={function () { return onLoad(); }}/>
      {line && <p className="text-center text-body2 text-fg-primary">{line}</p>}
    </div>);
}
export { LoadMore };
