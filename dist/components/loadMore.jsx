'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import Button from './button';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// The nearest ancestor that scrolls up and down, or the page
var scrollParent = function (from) {
    var _a;
    for (var el = from === null || from === void 0 ? void 0 : from.parentElement; el; el = el.parentElement) {
        if (/auto|scroll|overlay/.test(getComputedStyle(el).overflowY))
            return el;
    }
    return (_a = document.scrollingElement) !== null && _a !== void 0 ? _a : null;
};
// One small Button at the end of a list that has more. The app unmounts it when nothing is left.
export default function LoadMore(_a) {
    var id = _a.id, label = _a.label, onLoad = _a.onLoad, _b = _a.loading, loading = _b === void 0 ? false : _b, _c = _a.failed, failed = _c === void 0 ? false : _c, _d = _a.auto, auto = _d === void 0 ? false : _d, _e = _a.edge, edge = _e === void 0 ? 'bottom' : _e;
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
    // At the top edge, a page added above pushes the rows down. Put the scroll back so they stay where they were:
    // the same distance from the bottom as when the load began.
    var anchor = useRef(null);
    var wasAnchored = useRef(false);
    useIsomorphicLayoutEffect(function () {
        if (edge !== 'top') {
            anchor.current = null;
            wasAnchored.current = false;
            return;
        }
        if (loading && !wasAnchored.current) {
            var parent_1 = scrollParent(root.current);
            anchor.current = parent_1 && { parent: parent_1, fromBottom: parent_1.scrollHeight - parent_1.scrollTop };
        }
        else if (!loading && wasAnchored.current && anchor.current) {
            var _a = anchor.current, parent_2 = _a.parent, fromBottom = _a.fromBottom;
            parent_2.scrollTop = parent_2.scrollHeight - fromBottom;
            anchor.current = null;
        }
        wasAnchored.current = loading;
    }, [loading, edge]);
    return (<div ref={root} className="flex justify-center py-1">
      <Button id={id} size="small" type="tertiary" state="enabled" label={label} loading={loading} onClickButton={onLoad}/>
    </div>);
}
export { LoadMore };
