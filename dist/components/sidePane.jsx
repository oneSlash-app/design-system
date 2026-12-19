'use client';
import React, { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import IconButton from './iconButton';
import TitleBar from './titleBar';
import { focusRing } from './sharedStyles';
import { claimEvent, isInTopOverlay } from '../internal/overlayStack';
import { clampWidth, dragWidth, keyWidth, paneLimits } from '../internal/resize';
// useLayoutEffect warns on a server render, where it cannot run; useEffect is the same there and silent
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const DEFAULT_WIDTH = 384;
/**
 * A pane beside the page, not over it: no scrim, the page stays usable. Focus moves to its title on
 * open and back to the opener on close. Escape closes it while focus is inside and no overlay is on top.
 * Escape anywhere inside the pane closes it, including an Escape that hides a tooltip or clears a field.
 */
const SidePane = forwardRef(function SidePane({ title, onClose, children, actions, width, onWidthChange, minWidth = 320, maxWidth, closeLabel, back, meta, padding = 'default' }, ref) {
    const asideRef = useRef(null);
    const titleId = useId();
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;
    const focusTitle = () => document.getElementById(titleId)?.focus();
    useImperativeHandle(ref, () => ({ focus: focusTitle }));
    // Focus the title on mount, and on unmount give focus back to what had it, if focus was in the pane.
    // A layout effect, so the cleanup runs while the pane is still on the page and can tell.
    const returnTo = useRef(null);
    const mounted = useRef(false);
    useIsomorphicLayoutEffect(() => {
        mounted.current = true;
        const aside = asideRef.current;
        const active = document.activeElement;
        // StrictMode runs this twice; the second run finds focus already in the pane and keeps the opener
        if (active && !aside?.contains(active))
            returnTo.current = active;
        focusTitle();
        return () => {
            mounted.current = false;
            if (!aside?.contains(document.activeElement))
                return;
            const target = returnTo.current;
            // After the commit: the opener may be in content that shows again in the same update
            // (AppShell hides main beside a pane below lg). A remount in StrictMode cancels it.
            queueMicrotask(() => {
                if (!mounted.current)
                    target?.focus();
            });
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    // On window, after Popover's document listener, which keeps a menu's Escape to itself
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key !== 'Escape' || e.defaultPrevented)
                return;
            const aside = asideRef.current;
            if (!aside || !aside.contains(document.activeElement) || !isInTopOverlay(aside))
                return;
            if (claimEvent(e))
                onCloseRef.current();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);
    const resizable = !!onWidthChange;
    const sized = resizable || width !== undefined;
    // The default maximum needs the window, so it is known only after mount (the server uses the width)
    const [windowWidth, setWindowWidth] = useState(null);
    useEffect(() => {
        if (!sized || maxWidth !== undefined)
            return;
        const update = () => setWindowWidth(window.innerWidth);
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, [sized, maxWidth]);
    const limits = maxWidth !== undefined || windowWidth !== null
        ? paneLimits(minWidth, maxWidth, windowWidth ?? 0)
        : { min: minWidth, max: Math.max(minWidth, width ?? DEFAULT_WIDTH) };
    const current = clampWidth(width ?? DEFAULT_WIDTH, limits.min, limits.max);
    const drag = useRef(null);
    const endDrag = (e) => {
        drag.current = null;
        if (e.currentTarget.hasPointerCapture?.(e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
    };
    return (<aside ref={asideRef} aria-labelledby={titleId} style={sized ? { '--side-pane-width': `${current}px` } : undefined} className={`relative flex w-full min-w-0 flex-col bg-background-default lg:h-full lg:shrink-0 lg:border-l lg:border-misc-divider ${sized ? 'lg:w-[var(--side-pane-width)]' : 'lg:w-[24rem]'}`}>
      {resizable && (<div role="separator" aria-orientation="vertical" aria-valuenow={current} aria-valuemin={limits.min} aria-valuemax={limits.max} aria-label={`Resize ${title}`} tabIndex={0} className={`group absolute inset-y-0 left-0 z-10 w-3 -translate-x-1/2 cursor-col-resize touch-none hidden lg:block ${focusRing}`} onKeyDown={(e) => {
                const next = keyWidth(e.key, current, limits.min, limits.max);
                if (next === null)
                    return;
                e.preventDefault();
                onWidthChange(next);
            }} onPointerDown={(e) => {
                if (e.button !== 0)
                    return;
                // No text selection while dragging
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                drag.current = { x: e.clientX, width: current };
            }} onPointerMove={(e) => {
                if (!drag.current)
                    return;
                // The button came up somewhere the up event never reached us
                if (e.buttons === 0) {
                    drag.current = null;
                    return;
                }
                onWidthChange(dragWidth(drag.current.width, drag.current.x, e.clientX, limits.min, limits.max));
            }} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={() => {
                drag.current = null;
            }}>
          <div className="mx-auto h-full w-0.5 group-hover:bg-fg-secondary group-active:bg-fg-primary"/>
        </div>)}
      <div className="shrink-0 border-b border-misc-divider py-2 pl-4 pr-2">
        <TitleBar title={title} level={2} id={titleId} back={back} meta={meta} actions={<>
              {actions}
              <IconButton color="iconOnly" state="enabled" size="medium" icon={X} ariaLabel={closeLabel ?? `Close ${title}`} onClick={onClose}/>
            </>}/>
      </div>
      <div className={`min-h-0 flex-1 overflow-y-auto${padding === 'none' ? '' : ' px-4 py-4'} text-body1 text-fg-primary`} style={{ scrollbarWidth: 'thin' }}>
        {children}
      </div>
    </aside>);
});
export default SidePane;
export { SidePane };
