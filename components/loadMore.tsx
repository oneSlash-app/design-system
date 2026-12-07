'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import Button from './button';

interface LoadMoreProps {
  /** On the Button, so a page can point at it or move focus to it. Name it `<thing>-more`. */
  id: string;
  /** The Button's name, in Title Case: "Show Earlier Messages". It stays while loading. */
  label: string;
  /** Asks the app for the next page. A press always calls it, even after a failure. */
  onLoad: () => void;
  /** The page is on its way. The Button keeps its label, shows a spinner and stays focusable, and ignores presses. */
  loading?: boolean;
  /** The last load failed. With `auto`, the part stops loading by itself and leaves it to a press. Say what went wrong in text next to it, and change the label to "Try Again". */
  failed?: boolean;
  /** Calls `onLoad` when the part scrolls into view, and again only after `loading` has gone true and back to false.
   * It uses the part's own `IntersectionObserver`; where there is none, it is only a Button. */
  auto?: boolean;
  /** Which end of the list the part sits at. With `top`, the rows in view stay where they are when a page is added above them. Default `bottom`. */
  edge?: 'top' | 'bottom';
}

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// The nearest ancestor that scrolls up and down, or the page
const scrollParent = (from: HTMLElement | null): HTMLElement | null => {
  for (let el = from?.parentElement; el; el = el.parentElement) {
    if (/auto|scroll|overlay/.test(getComputedStyle(el).overflowY)) return el;
  }
  return (document.scrollingElement as HTMLElement | null) ?? null;
};

// One small Button at the end of a list that has more. The app unmounts it when nothing is left.
export default function LoadMore({ id, label, onLoad, loading = false, failed = false, auto = false, edge = 'bottom' }: LoadMoreProps) {
  const root = useRef<HTMLDivElement>(null);
  // What the observer needs to read when it fires, without restarting it on every render
  const latest = useRef({ auto, loading, failed, onLoad });
  const inView = useRef(false);
  // Off from the moment onLoad is called until a load has gone true and back to false
  const armed = useRef(true);
  const wasLoading = useRef(loading);
  const observer = useRef<IntersectionObserver | null>(null);

  const loadIfDue = () => {
    const now = latest.current;
    if (!now.auto || !armed.current || !inView.current || now.loading || now.failed) return;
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
    if (!auto || !el || typeof IntersectionObserver === 'undefined') return;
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

  // At the top edge, a page added above pushes the rows down. Put the scroll back so they stay where they were:
  // the same distance from the bottom as when the load began.
  const anchor = useRef<{ parent: HTMLElement; fromBottom: number } | null>(null);
  const wasAnchored = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (edge !== 'top') {
      anchor.current = null;
      wasAnchored.current = false;
      return;
    }
    if (loading && !wasAnchored.current) {
      const parent = scrollParent(root.current);
      anchor.current = parent && { parent, fromBottom: parent.scrollHeight - parent.scrollTop };
    } else if (!loading && wasAnchored.current && anchor.current) {
      const { parent, fromBottom } = anchor.current;
      parent.scrollTop = parent.scrollHeight - fromBottom;
      anchor.current = null;
    }
    wasAnchored.current = loading;
  }, [loading, edge]);

  return (
    <div ref={root} className="flex justify-center py-1">
      <Button id={id} size="small" type="tertiary" state="enabled" label={label} loading={loading} onClickButton={onLoad} />
    </div>
  );
}

export { LoadMore };
