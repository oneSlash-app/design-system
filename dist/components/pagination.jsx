'use client';
import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './button';
import IconButton from './iconButton';
import { formatCount } from './formatNumber';
/**
 * Previous and Next with the page named in words. There are no numbered buttons: they do not fit a phone or 500 pages.
 * The page text is a polite live region. When the press that reaches the first or last page leaves focus on a
 * disabled button, focus moves to the other one.
 */
export default function Pagination(_a) {
    var page = _a.page, pageCount = _a.pageCount, onPageChange = _a.onPageChange, _b = _a["aria-label"], ariaLabel = _b === void 0 ? 'Pages' : _b, _c = _a.variant, variant = _c === void 0 ? 'default' : _c, getHref = _a.getHref, scrollTargetId = _a.scrollTargetId;
    var navRef = useRef(null);
    var prevRef = useRef(null);
    var nextRef = useRef(null);
    var pending = useRef(null);
    var onChange = useRef(onPageChange);
    onChange.current = onPageChange;
    var lastPage = useRef(page);
    // The page a press of Previous or Next asked for, so only reaching it scrolls: a parent resetting the page, the clamp and the first render do not
    var pressed = useRef(null);
    var last = Math.max(1, pageCount);
    var shown = Math.max(1, Math.min(page, last));
    // A filter that leaves fewer pages than the one being shown
    useEffect(function () {
        var _a;
        if (page > pageCount)
            (_a = onChange.current) === null || _a === void 0 ? void 0 : _a.call(onChange, last);
    }, [page, pageCount, last]);
    // Focus must not drop to the page when the Button it was on turns disabled
    useEffect(function () {
        var _a, _b;
        var p = pending.current;
        if (!p || p.to !== shown)
            return;
        pending.current = null;
        var active = document.activeElement;
        if (active && active !== document.body && !((_a = navRef.current) === null || _a === void 0 ? void 0 : _a.contains(active)))
            return;
        (_b = (p.focus === 'prev' ? prevRef : nextRef).current) === null || _b === void 0 ? void 0 : _b.focus();
    }, [shown]);
    useEffect(function () {
        var _a;
        if (lastPage.current === shown)
            return;
        lastPage.current = shown;
        var byPress = pressed.current === shown;
        pressed.current = null;
        if (!scrollTargetId || !byPress)
            return;
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        (_a = document.getElementById(scrollTargetId)) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
    }, [shown, scrollTargetId]);
    if (pageCount <= 1)
        return null;
    var atFirst = shown <= 1;
    var atLast = shown >= last;
    var go = function (to, from) {
        var _a;
        if (to < 1 || to > last || to === shown)
            return;
        if (to === 1 || to === last)
            pending.current = { to: to, focus: from === 'prev' ? 'next' : 'prev' };
        pressed.current = to;
        (_a = onChange.current) === null || _a === void 0 ? void 0 : _a.call(onChange, to);
    };
    var prevHref = getHref && !atFirst ? getHref(shown - 1) : undefined;
    var nextHref = getHref && !atLast ? getHref(shown + 1) : undefined;
    // `rel` is not a Button prop; it lands on the anchor with the rest
    var prevRel = prevHref ? { rel: 'prev' } : {};
    var nextRel = nextHref ? { rel: 'next' } : {};
    var of = "".concat(formatCount(shown), " of ").concat(formatCount(pageCount));
    var text = variant === 'compact' ? of : "Page ".concat(of);
    var live = (<span aria-live="polite" aria-atomic="true" className={"tabular-nums text-fg-secondary ".concat(variant === 'compact' ? 'text-caption' : 'text-body2')}>
      {text}
    </span>);
    if (variant === 'compact') {
        return (<nav ref={navRef} aria-label={ariaLabel} className="flex items-center gap-1">
        <IconButton ref={prevRef} color="iconOnly" size="tiny" state={atFirst ? 'disabled' : 'enabled'} icon={ChevronLeft} ariaLabel="Previous page" href={prevHref} onClick={function () { return go(shown - 1, 'prev'); }} {...prevRel}/>
        {live}
        <IconButton ref={nextRef} color="iconOnly" size="tiny" state={atLast ? 'disabled' : 'enabled'} icon={ChevronRight} ariaLabel="Next page" href={nextHref} onClick={function () { return go(shown + 1, 'next'); }} {...nextRel}/>
      </nav>);
    }
    return (<nav ref={navRef} aria-label={ariaLabel} className="flex items-center justify-between gap-2">
      <Button ref={prevRef} size="small" type="tertiary" state={atFirst ? 'disabled' : 'enabled'} label="Previous" decoIcon={ChevronLeft} aria-label="Previous page" href={prevHref} onClickButton={function () { return go(shown - 1, 'prev'); }} {...prevRel}/>
      {live}
      <Button ref={nextRef} size="small" type="tertiary" state={atLast ? 'disabled' : 'enabled'} label="Next" actionIcon={ChevronRight} aria-label="Next page" href={nextHref} onClickButton={function () { return go(shown + 1, 'next'); }} {...nextRel}/>
    </nav>);
}
