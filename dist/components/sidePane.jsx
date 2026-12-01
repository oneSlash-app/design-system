'use client';
import React, { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import IconButton from './iconButton';
import TitleBar from './titleBar';
import { focusRing } from './sharedStyles';
import { claimEvent, isInTopOverlay } from '../internal/overlayStack';
import { clampWidth, dragWidth, keyWidth, paneLimits } from '../internal/resize';
// useLayoutEffect warns on a server render, where it cannot run; useEffect is the same there and silent
var useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
var DEFAULT_WIDTH = 384;
/**
 * A pane beside the page, not over it: no scrim, the page stays usable. Focus moves to its title on
 * open and back to the opener on close. Escape closes it while focus is inside and no overlay is on top.
 * Escape anywhere inside the pane closes it, including an Escape that hides a tooltip or clears a field.
 */
var SidePane = forwardRef(function SidePane(_a, ref) {
    var title = _a.title, onClose = _a.onClose, children = _a.children, actions = _a.actions, width = _a.width, onWidthChange = _a.onWidthChange, _b = _a.minWidth, minWidth = _b === void 0 ? 320 : _b, maxWidth = _a.maxWidth, closeLabel = _a.closeLabel, back = _a.back, meta = _a.meta, _c = _a.padding, padding = _c === void 0 ? 'default' : _c;
    var asideRef = useRef(null);
    var titleId = useId();
    var onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;
    var focusTitle = function () { var _a; return (_a = document.getElementById(titleId)) === null || _a === void 0 ? void 0 : _a.focus(); };
    useImperativeHandle(ref, function () { return ({ focus: focusTitle }); });
    // Focus the title on mount, and on unmount give focus back to what had it, if focus was in the pane.
    // A layout effect, so the cleanup runs while the pane is still on the page and can tell.
    var returnTo = useRef(null);
    var mounted = useRef(false);
    useIsomorphicLayoutEffect(function () {
        mounted.current = true;
        var aside = asideRef.current;
        var active = document.activeElement;
        // StrictMode runs this twice; the second run finds focus already in the pane and keeps the opener
        if (active && !(aside === null || aside === void 0 ? void 0 : aside.contains(active)))
            returnTo.current = active;
        focusTitle();
        return function () {
            mounted.current = false;
            if (!(aside === null || aside === void 0 ? void 0 : aside.contains(document.activeElement)))
                return;
            var target = returnTo.current;
            // After the commit: the opener may be in content that shows again in the same update
            // (AppShell hides main beside a pane below lg). A remount in StrictMode cancels it.
            queueMicrotask(function () {
                if (!mounted.current)
                    target === null || target === void 0 ? void 0 : target.focus();
            });
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    // On window, after Popover's document listener, which keeps a menu's Escape to itself
    useEffect(function () {
        var handleKeyDown = function (e) {
            if (e.key !== 'Escape' || e.defaultPrevented)
                return;
            var aside = asideRef.current;
            if (!aside || !aside.contains(document.activeElement) || !isInTopOverlay(aside))
                return;
            if (claimEvent(e))
                onCloseRef.current();
        };
        window.addEventListener('keydown', handleKeyDown);
        return function () { return window.removeEventListener('keydown', handleKeyDown); };
    }, []);
    var resizable = !!onWidthChange;
    var sized = resizable || width !== undefined;
    // The default maximum needs the window, so it is known only after mount (the server uses the width)
    var _d = useState(null), windowWidth = _d[0], setWindowWidth = _d[1];
    useEffect(function () {
        if (!sized || maxWidth !== undefined)
            return;
        var update = function () { return setWindowWidth(window.innerWidth); };
        update();
        window.addEventListener('resize', update);
        return function () { return window.removeEventListener('resize', update); };
    }, [sized, maxWidth]);
    var limits = maxWidth !== undefined || windowWidth !== null
        ? paneLimits(minWidth, maxWidth, windowWidth !== null && windowWidth !== void 0 ? windowWidth : 0)
        : { min: minWidth, max: Math.max(minWidth, width !== null && width !== void 0 ? width : DEFAULT_WIDTH) };
    var current = clampWidth(width !== null && width !== void 0 ? width : DEFAULT_WIDTH, limits.min, limits.max);
    var drag = useRef(null);
    var endDrag = function (e) {
        var _a, _b;
        drag.current = null;
        if ((_b = (_a = e.currentTarget).hasPointerCapture) === null || _b === void 0 ? void 0 : _b.call(_a, e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
    };
    return (<aside ref={asideRef} aria-labelledby={titleId} style={sized ? { '--side-pane-width': "".concat(current, "px") } : undefined} className={"relative flex w-full min-w-0 flex-col bg-background-default lg:h-full lg:shrink-0 lg:border-l lg:border-misc-divider ".concat(sized ? 'lg:w-[var(--side-pane-width)]' : 'lg:w-[24rem]')}>
      {resizable && (<div role="separator" aria-orientation="vertical" aria-valuenow={current} aria-valuemin={limits.min} aria-valuemax={limits.max} aria-label={"Resize ".concat(title)} tabIndex={0} className={"group absolute inset-y-0 left-0 z-10 w-3 -translate-x-1/2 cursor-col-resize touch-none hidden lg:block ".concat(focusRing)} onKeyDown={function (e) {
                var next = keyWidth(e.key, current, limits.min, limits.max);
                if (next === null)
                    return;
                e.preventDefault();
                onWidthChange(next);
            }} onPointerDown={function (e) {
                var _a, _b;
                if (e.button !== 0)
                    return;
                // No text selection while dragging
                e.preventDefault();
                (_b = (_a = e.currentTarget).setPointerCapture) === null || _b === void 0 ? void 0 : _b.call(_a, e.pointerId);
                drag.current = { x: e.clientX, width: current };
            }} onPointerMove={function (e) {
                if (!drag.current)
                    return;
                // The button came up somewhere the up event never reached us
                if (e.buttons === 0) {
                    drag.current = null;
                    return;
                }
                onWidthChange(dragWidth(drag.current.width, drag.current.x, e.clientX, limits.min, limits.max));
            }} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={function () {
                drag.current = null;
            }}>
          <div className="mx-auto h-full w-0.5 group-hover:bg-fg-secondary group-active:bg-fg-primary"/>
        </div>)}
      <div className="shrink-0 border-b border-misc-divider py-2 pl-4 pr-2">
        <TitleBar title={title} level={2} id={titleId} back={back} meta={meta} actions={<>
              {actions}
              <IconButton color="iconOnly" state="enabled" size="medium" icon={X} ariaLabel={closeLabel !== null && closeLabel !== void 0 ? closeLabel : "Close ".concat(title)} onClick={onClose}/>
            </>}/>
      </div>
      <div className={"min-h-0 flex-1 overflow-y-auto".concat(padding === 'none' ? '' : ' px-4 py-4', " text-body1 text-fg-primary")} style={{ scrollbarWidth: 'thin' }}>
        {children}
      </div>
    </aside>);
});
export default SidePane;
export { SidePane };
