'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, Play, VideoOff, X } from 'lucide-react';
import Modal from './modal';
import IconButton from './iconButton';
import Icon from './icon';
import Image from './image';
import Figure from './figure';
import { formatCount } from './formatNumber';
import { focusRing } from './sharedStyles';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// A horizontal move this long on touch steps to the next or previous item
var SWIPE_PX = 40;
// The image or video in its frame, or the words that stand in for it when it fails. Mounted per item (keyed by src), so
// its layout effect attaches the error listener before the browser can report a failure.
function Frame(_a) {
    var image = _a.image, broken = _a.broken, onBroken = _a.onBroken, onSwipe = _a.onSwipe;
    var ref = useRef(null);
    var start = useRef(null);
    var onBrokenRef = useRef(onBroken);
    onBrokenRef.current = onBroken;
    useIsomorphicLayoutEffect(function () {
        var _a;
        var media = (_a = ref.current) === null || _a === void 0 ? void 0 : _a.querySelector('img, video');
        if (!media)
            return;
        var fail = function () { return onBrokenRef.current(); };
        media.addEventListener('error', fail);
        if (media instanceof HTMLVideoElement && media.error)
            fail();
        return function () {
            media.removeEventListener('error', fail);
            // A video stops when the viewer steps to another item
            if (media instanceof HTMLVideoElement)
                media.pause();
        };
    }, []);
    var video = image.kind === 'video';
    return (<div ref={ref} className="relative min-h-0 flex-1 touch-pan-y touch-pinch-zoom [&_img]:absolute [&_img]:inset-0 [&_img]:h-full [&_img]:w-full" onPointerDown={function (e) {
            // A swipe that starts on a video is left to the video's controls
            start.current = e.pointerType === 'touch' && !(e.target instanceof HTMLVideoElement) ? { x: e.clientX, y: e.clientY } : null;
        }} onPointerUp={function (e) {
            var s = start.current;
            start.current = null;
            if (!s)
                return;
            var dx = e.clientX - s.x;
            if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) <= Math.abs(e.clientY - s.y))
                return;
            onSwipe(dx < 0 ? 'next' : 'prev');
        }} onPointerCancel={function () {
            start.current = null;
        }}>
      {broken ? (<div className="absolute inset-0 flex flex-col items-center justify-center gap-small rounded-control bg-background-panel p-large text-center">
          <Icon icon={video ? VideoOff : ImageOff} size="medium" color="disabled"/>
          <p className="text-body1 text-fg-primary">{video ? 'This video could not be loaded.' : 'This image could not be loaded.'}</p>
          <p className="text-body2 text-fg-secondary">{image.alt}</p>
        </div>) : image.kind === 'video' ? (<video src={image.src} poster={image.poster} aria-label={image.alt} controls playsInline preload="metadata" className="absolute inset-0 m-auto max-h-full max-w-full object-contain">
          <track kind="captions" src={image.captions.src} srcLang={image.captions.srclang} label={image.captions.label} default/>
        </video>) : (<Image src={image.src} alt={image.alt} fit="contain"/>)}
    </div>);
}
/**
 * Images and videos in a full-size Modal: the item fits the viewport, its caption under it, and '2 of 5' after the
 * title. 'Previous image' and 'Next image' ('Previous video' and 'Next video' when that neighbour is a video),
 * ArrowLeft and ArrowRight, and a 40px swipe on touch step one item and stop at
 * the ends; the Button at an end is disabled and focus moves to the other one, as Pagination does. Escape, the
 * backdrop and Close close it, and the Modal gives focus back to what opened it. A video item plays with the browser's
 * controls and its captions on; it never starts by itself, the arrows and a swipe on it are left to it, and it pauses
 * when the viewer steps away or closes.
 */
export default function Lightbox(_a) {
    var _b, _c;
    var images = _a.images, index = _a.index, onIndexChange = _a.onIndexChange, isOpen = _a.isOpen, onClose = _a.onClose, _d = _a["aria-label"], ariaLabel = _d === void 0 ? 'Image viewer' : _d;
    var count = images.length;
    var at = Math.min(Math.max(index, 0), Math.max(count - 1, 0));
    var image = images[at];
    var many = count >= 2;
    var atFirst = at <= 0;
    var atLast = at >= count - 1;
    var viewRef = useRef(null);
    var prevRef = useRef(null);
    var nextRef = useRef(null);
    var pending = useRef(null);
    var onChange = useRef(onIndexChange);
    onChange.current = onIndexChange;
    var _e = useState({}), broken = _e[0], setBroken = _e[1];
    var go = function (to, from) {
        if (to < 0 || to > count - 1 || to === at)
            return;
        if (to === 0 || to === count - 1)
            pending.current = { to: to, focus: from === 'prev' ? 'next' : 'prev' };
        onChange.current(to);
    };
    var goRef = useRef(go);
    goRef.current = go;
    // Focus must not drop to the page when the Button it was on turns disabled at an end
    useEffect(function () {
        var _a, _b;
        var p = pending.current;
        if (!p || p.to !== at)
            return;
        pending.current = null;
        var dialog = (_a = viewRef.current) === null || _a === void 0 ? void 0 : _a.closest('[role="dialog"]');
        var disabled = p.focus === 'prev' ? nextRef.current : prevRef.current;
        var active = document.activeElement;
        if (active && active !== document.body && active !== disabled && (dialog === null || dialog === void 0 ? void 0 : dialog.contains(active)))
            return;
        (_b = (p.focus === 'prev' ? prevRef : nextRef).current) === null || _b === void 0 ? void 0 : _b.focus();
    }, [at]);
    // A playing video stops as the viewer starts to close, not when it has faded out
    useEffect(function () {
        var _a, _b;
        if (!isOpen)
            (_b = (_a = viewRef.current) === null || _a === void 0 ? void 0 : _a.querySelector('video')) === null || _b === void 0 ? void 0 : _b.pause();
    }, [isOpen]);
    // ArrowLeft and ArrowRight step while focus is in this viewer, wherever it is in the dialog, except on a video, where
    // they seek
    useEffect(function () {
        if (!isOpen || !many)
            return;
        var onKey = function (e) {
            var _a;
            if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
                return;
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')
                return;
            if (e.target instanceof HTMLVideoElement)
                return;
            var dialog = (_a = viewRef.current) === null || _a === void 0 ? void 0 : _a.closest('[role="dialog"]');
            if (!dialog || !(e.target instanceof Node) || !dialog.contains(e.target))
                return;
            e.preventDefault();
            if (e.key === 'ArrowLeft')
                goRef.current(at - 1, 'prev');
            else
                goRef.current(at + 1, 'next');
        };
        document.addEventListener('keydown', onKey);
        return function () { return document.removeEventListener('keydown', onKey); };
    }, [isOpen, many, at]);
    if (!image)
        return null;
    var title = image.caption || image.alt;
    var of = many ? "".concat(formatCount(at + 1), " of ").concat(formatCount(count)) : undefined;
    return (<Modal isOpen={isOpen} onClose={onClose} size="fill" title={title} secondTitle={of} aria-label={ariaLabel} actions={<IconButton color="iconOnly" size="medium" state="enabled" icon={X} ariaLabel="Close" onClick={onClose}/>}>
      <div ref={viewRef} className="flex h-full min-h-0 flex-col gap-medium">
        <figure className="flex min-h-0 flex-1 flex-col gap-medium">
          <Frame key={image.src} image={image} broken={!!broken[image.src]} onBroken={function () { return setBroken(function (b) {
        var _a;
        return (__assign(__assign({}, b), (_a = {}, _a[image.src] = true, _a)));
    }); }} onSwipe={function (direction) { return (direction === 'next' ? go(at + 1, 'next') : go(at - 1, 'prev')); }}/>
          {image.caption && <figcaption aria-hidden="true" className="text-body2 text-fg-secondary">{image.caption}</figcaption>}
        </figure>
        {many && (<div className="flex shrink-0 items-center justify-between gap-medium">
            <IconButton ref={prevRef} color="tertiary" size="large" state={atFirst ? 'disabled' : 'enabled'} icon={ChevronLeft} ariaLabel={((_b = images[at - 1]) === null || _b === void 0 ? void 0 : _b.kind) === 'video' ? 'Previous video' : 'Previous image'} onClick={function () { return go(at - 1, 'prev'); }}/>
            {/* The count is in the title; say it when it changes, as the title is not read again */}
            <span className="sr-only" aria-live="polite" aria-atomic="true">{image.caption ? "".concat(image.caption, ". ").concat(image.alt, ", ").concat(of) : "".concat(image.alt, ", ").concat(of)}</span>
            <IconButton ref={nextRef} color="tertiary" size="large" state={atLast ? 'disabled' : 'enabled'} icon={ChevronRight} ariaLabel={((_c = images[at + 1]) === null || _c === void 0 ? void 0 : _c.kind) === 'video' ? 'Next video' : 'Next image'} onClick={function () { return go(at + 1, 'next'); }}/>
          </div>)}
      </div>
    </Modal>);
}
/**
 * A thumbnail that opens the Lightbox: a button named 'Open image: <alt>' around a cropped Figure. A video's thumbnail
 * is its poster with a Play circle, named 'Play video: <alt>'. When the image or poster fails, a tile with 'Image not
 * loaded' takes its place in the same box, and it still opens the viewer.
 */
export function LightboxThumbnail(_a) {
    var image = _a.image, onOpen = _a.onOpen;
    var ref = useRef(null);
    var video = image.kind === 'video';
    var src = image.kind === 'video' ? image.poster : image.src;
    // The src that failed, so a new src starts over and a late result for an old one changes nothing
    var _b = useState(null), failedSrc = _b[0], setFailedSrc = _b[1];
    var broken = failedSrc === src;
    useIsomorphicLayoutEffect(function () {
        var _a;
        if (broken)
            return;
        var img = (_a = ref.current) === null || _a === void 0 ? void 0 : _a.querySelector('img');
        if (!img)
            return;
        var live = true;
        var fail = function () {
            if (live)
                setFailedSrc(src);
        };
        var probe = null;
        img.addEventListener('error', fail);
        // An image that failed before this listener existed (server-rendered HTML) is complete with no pixels. decode()
        // rejects for it; a loaded image resolves, and one still loading is not complete and waits for the error event.
        if (img.complete) {
            img.decode().catch(function () {
                if (!live || img.naturalWidth !== 0)
                    return;
                // A good image with no natural size (an SVG with only a viewBox) loads again; a broken one fails again.
                // The probe is never put in the page.
                probe = document.createElement('img');
                probe.onerror = fail;
                probe.src = src;
            });
        }
        return function () {
            live = false;
            img.removeEventListener('error', fail);
            if (probe)
                probe.onerror = null;
        };
    }, [src, broken]);
    return (<button ref={ref} type="button" aria-label={video ? "Play video: ".concat(image.alt) : "Open image: ".concat(image.alt)} onClick={onOpen} className={"block w-full ".concat(video ? 'cursor-pointer' : 'cursor-zoom-in', " rounded-container transition-opacity hover:opacity-90 motion-reduce:transition-none ").concat(focusRing)}>
      <Figure crop={4 / 3}>
        {broken ? (<div className="absolute inset-0 flex flex-col items-center justify-center gap-small bg-background-panel p-small text-center">
            <Icon icon={ImageOff} size="small" color="disabled"/>
            <span className="text-caption text-fg-secondary">Image not loaded</span>
          </div>) : (<Image src={src} alt=""/>)}
        {video && !broken && (<span className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-full border-2 border-fg-primary bg-background-default p-small">
              <Icon icon={Play} size="medium"/>
            </span>
          </span>)}
      </Figure>
    </button>);
}
export { Lightbox };
