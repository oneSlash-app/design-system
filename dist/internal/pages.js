// Pages side by side in one box: the current one, and while it moves, the one beside it. They follow a finger, or slide
// when the index changes. Places are written to the elements, so a swipe renders nothing but the page that comes in.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { drag, ownsSwipe } from './drag';
import { mover } from './mover';
// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
/** A page let go past this much of the width, read this many seconds ahead, gives way to the one beside it */
const STEP_AT = 0.42;
const AHEAD = 0.18;
/** How much of a pull past the first or last page is followed */
const STRETCH = 0.35;
/** How long the parent has to change the index before the page goes back, in ms */
const ANSWER = 100;
/** The most speed a page keeps, as a share of the way left per second, so it never shows what is past it */
const FASTEST = 15;
export function usePages(props) {
    const latest = useRef(props);
    latest.current = props;
    const [box] = useState(() => {
        let current = props.index;
        let currentEl = null;
        // The page beside: its index, its side (1 is the end side), and its element once it is drawn
        let beside = null;
        let side = 1;
        let besideEl = null;
        let width = 0;
        let timer;
        // Copies of pages that were still leaving when the next change came, each this far from the current one
        let trail = [];
        const x = mover((at) => {
            trail.forEach(({ el, off }) => { el.style.transform = `translateX(${at + off}px)`; });
            if (currentEl)
                currentEl.style.transform = at === 0 ? '' : `translateX(${at}px)`;
            if (besideEl)
                besideEl.style.transform = `translateX(${at + side * width}px)`;
        });
        const release = () => {
            if (!besideEl)
                return;
            const { style } = besideEl;
            style.position = style.top = style.left = style.width = style.transform = '';
            besideEl.removeAttribute('aria-hidden');
            besideEl.removeAttribute('inert');
            if (latest.current.hides)
                besideEl.hidden = true;
            besideEl = null;
        };
        const adopt = () => {
            const view = latest.current.view();
            const el = beside === null ? null : latest.current.page(beside);
            if (!view || !el || el === besideEl)
                return;
            release();
            besideEl = el;
            el.hidden = false;
            el.setAttribute('aria-hidden', 'true');
            el.setAttribute('inert', '');
            Object.assign(el.style, { position: 'absolute', top: '0', left: '0', width: '100%', transform: `translateX(${x.at + side * width}px)` });
            view.style.minHeight = `${Math.max(currentEl?.offsetHeight ?? 0, el.offsetHeight)}px`;
        };
        const setBeside = (next, way) => {
            if (next === beside && (next === null || way === side))
                return;
            release();
            beside = next;
            side = way;
            latest.current.show?.(next);
            adopt();
        };
        const hold = () => {
            const view = latest.current.view();
            if (!view)
                return;
            width = view.clientWidth;
            view.style.position = 'relative';
            // `clip` leaves a sticky header in the page where it is. A browser without it keeps `hidden`.
            view.style.overflow = 'hidden';
            view.style.overflow = 'clip';
        };
        const rest = () => {
            trail.forEach(({ el }) => el.remove());
            trail = [];
            setBeside(null, side);
            const view = latest.current.view();
            if (view)
                view.style.position = view.style.overflow = view.style.minHeight = '';
            if (currentEl)
                currentEl.style.transform = '';
        };
        const home = () => x.go(0, 'slide', { onEnd: rest });
        return {
            /** After each render */
            place() {
                const { index, page, slides } = latest.current;
                if (index === current) {
                    currentEl = page(index);
                    adopt();
                    return;
                }
                clearTimeout(timer);
                const way = Math.sign(index - current);
                const was = current;
                const { speed } = x;
                x.stop();
                const before = page(was);
                const held = before?.contains(document.activeElement);
                hold();
                // Where the new page is now: it is beside already, or it comes in from its side
                const from = x.at + way * width;
                if (besideEl && besideEl !== page(index)) {
                    const el = besideEl.cloneNode(true);
                    [el, ...Array.from(el.querySelectorAll('[id]'))].forEach((e) => e.removeAttribute('id'));
                    latest.current.view()?.appendChild(el);
                    trail.push({ el, off: side * width });
                }
                trail.forEach((t) => { t.off -= way * width; });
                release();
                current = index;
                currentEl = page(index);
                beside = null;
                if (!before || !currentEl || width === 0 || slides?.() === false) {
                    if (currentEl)
                        currentEl.hidden = false;
                    x.put(0);
                    rest();
                    latest.current.show?.(null);
                    return;
                }
                beside = was;
                side = -way;
                adopt();
                x.put(from);
                // It may have been the page beside, which is hidden again as it is let go
                currentEl.hidden = false;
                if (held)
                    currentEl.focus({ preventScroll: true });
                x.go(0, 'slide', { velocity: Math.min(Math.abs(from) * FASTEST, Math.max(-Math.abs(from) * FASTEST, speed)), onEnd: rest });
            },
            listen(view) {
                let from = 0;
                const stop = drag(view, {
                    axis: 'x',
                    canStart: (e) => e.pointerType !== 'mouse' && !ownsSwipe(e.target, view) && latest.current.canSwipe?.(e) !== false,
                    onStart: () => {
                        clearTimeout(timer);
                        x.stop();
                        from = x.at;
                        hold();
                    },
                    onMove: (delta) => {
                        const at = from + delta;
                        const way = at < 0 ? 1 : -1;
                        const next = beside !== null && way === side ? beside : current + way;
                        const there = next >= 0 && next < latest.current.count;
                        setBeside(there ? next : null, way);
                        x.put(there ? Math.max(-width, Math.min(width, at)) : at * STRETCH);
                    },
                    onEnd: (delta, velocity, cancelled) => {
                        const { past, count } = latest.current;
                        x.speed = velocity;
                        // The finger's way decides, and not only the place: the page may have been caught while it was still coming in
                        const way = delta < 0 ? 1 : -1;
                        const to = current + way;
                        const ahead = past === undefined ? velocity * AHEAD : 0;
                        const far = -way * ((past === undefined && way === side ? x.at : delta) + ahead);
                        if (cancelled || delta === 0 || to < 0 || to >= count || far < (past ?? width * STEP_AT)) {
                            home();
                            return;
                        }
                        timer = setTimeout(() => {
                            x.speed = 0;
                            home();
                        }, ANSWER);
                        latest.current.onStep(to);
                    },
                });
                return () => {
                    stop();
                    clearTimeout(timer);
                    x.stop();
                };
            },
        };
    });
    useIsomorphicLayoutEffect(() => box.place());
    useEffect(() => {
        const view = latest.current.view();
        return view ? box.listen(view) : undefined;
    }, [box]);
}
