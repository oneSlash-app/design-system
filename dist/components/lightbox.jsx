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
import React, { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, Play, VideoOff, X } from 'lucide-react';
import Modal from './modal';
import IconButton from './iconButton';
import Icon from './icon';
import Image from './image';
import Figure from './figure';
import { formatCount } from './formatNumber';
import { focusRing } from './sharedStyles';
import { usePages } from '../internal/pages';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// A 40px swipe steps. Its first 6 to 10 tell it from a press, as a finger moves a few px at a time.
var SWIPE_PX = 30;
// The image or video in its frame, or the words that stand in for it when it fails. Mounted per item (keyed by src), so
// its layout effect attaches the error listener before the browser can report a failure.
var Frame = React.forwardRef(function Frame(_a, frameRef) {
    var image = _a.image, current = _a.current, broken = _a.broken, onBroken = _a.onBroken;
    var ref = useRef(null);
    useImperativeHandle(frameRef, function () { return ref.current; });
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
            if (media instanceof HTMLVideoElement)
                media.pause();
        };
    }, []);
    // A video stops as the viewer steps to another item, not when it has slid out
    useEffect(function () {
        var _a, _b;
        if (!current)
            (_b = (_a = ref.current) === null || _a === void 0 ? void 0 : _a.querySelector('video')) === null || _b === void 0 ? void 0 : _b.pause();
    }, [current]);
    var video = image.kind === 'video';
    return (<div ref={ref} tabIndex={-1} className="absolute inset-0 outline-none [&_img]:absolute [&_img]:inset-0 [&_img]:h-full [&_img]:w-full">
      {broken ? (<div className="absolute inset-0 flex flex-col items-center justify-center gap-small rounded-control bg-background-panel p-large text-center">
          <Icon icon={video ? VideoOff : ImageOff} size="medium" color="disabled"/>
          <p className="text-body1 text-fg-primary">{video ? 'This video could not be loaded.' : 'This image could not be loaded.'}</p>
          <p className="text-body2 text-fg-secondary">{image.alt}</p>
        </div>) : image.kind === 'video' ? (<video src={image.src} poster={image.poster} aria-label={image.alt} controls playsInline preload="metadata" className="absolute inset-0 m-auto max-h-full max-w-full object-contain">
          <track kind="captions" src={image.captions.src} srcLang={image.captions.srclang} label={image.captions.label} default/>
        </video>) : (<Image src={image.src} alt={image.alt} fit="contain"/>)}
    </div>);
});
// The item shown, and while it moves the one beside it. It follows a finger, and a swipe on a video is left to its controls.
function Frames(_a) {
    var images = _a.images, at = _a.at, broken = _a.broken, onBroken = _a.onBroken, onSwipe = _a.onSwipe;
    var view = useRef(null);
    var frames = useRef(new Map());
    var _b = useState(null), beside = _b[0], setBeside = _b[1];
    var _c = useState(at), last = _c[0], setLast = _c[1];
    if (last !== at) {
        setLast(at);
        setBeside(last < images.length ? last : null);
    }
    usePages({
        index: at,
        count: images.length,
        view: function () { return view.current; },
        page: function (i) { var _a; return (_a = frames.current.get(i)) !== null && _a !== void 0 ? _a : null; },
        show: setBeside,
        onStep: onSwipe,
        past: SWIPE_PX,
    });
    var drawn = beside === null || beside === at || beside >= images.length ? [at] : [at, beside].sort(function (a, b) { return a - b; });
    return (<div ref={view} className="relative min-h-0 flex-1 touch-pan-y touch-pinch-zoom">
      {drawn.map(function (i) { return (<Frame key={"".concat(i, " ").concat(images[i].src)} ref={function (el) {
                if (el)
                    frames.current.set(i, el);
                else
                    frames.current.delete(i);
            }} image={images[i]} current={i === at} broken={!!broken[images[i].src]} onBroken={function () { return onBroken(images[i].src); }}/>); })}
    </div>);
}
/**
 * Images and videos in a full-size Modal: the item fits the viewport, its caption under it, and '2 of 5' after the
 * title. 'Previous image' and 'Next image' ('Previous video' and 'Next video' when that neighbour is a video),
 * ArrowLeft and ArrowRight, and a 40px swipe by touch or pen step one item and stop at
 * the ends. The item follows the finger and the next one comes in beside it, while the title, the caption and the Buttons
 * stay still; the Button at an end is disabled and focus moves to the other one, as Pagination does. Escape, the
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
          <Frames images={images} at={at} broken={broken} onBroken={function (src) { return setBroken(function (b) {
        var _a;
        return (__assign(__assign({}, b), (_a = {}, _a[src] = true, _a)));
    }); }} onSwipe={function (to) { return go(to, to > at ? 'next' : 'prev'); }}/>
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
