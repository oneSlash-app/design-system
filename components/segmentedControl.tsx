'use client';
import React, { useRef } from 'react';
import {
  SlidingPill,
  segmentDisabledIdleClasses,
  segmentDisabledSelectedClasses,
  segmentIdleClasses,
  segmentItemClasses,
  segmentSelectedClasses,
  segmentSizes,
  segmentTrackClasses,
  segmentTrackStyle,
  useSlidingIndicator,
} from './slidingIndicator';

interface SegmentedControlProps {
  options: { value: string; label: string }[];
  /** The selected option's value. The control stays controlled: it shows `value` until the parent changes it. */
  value: string;
  onChange: (value: string) => void;
  /** Names the group, e.g. "Range". Required: the options alone do not say what they choose. */
  'aria-label': string;
  size?: 'medium' | 'small' | 'tiny';
  /** `fill` takes the width of its container. `fit` is as wide as its options, for a control that sits beside a heading. */
  width?: 'fill' | 'fit';
  /** Shows the value and takes no press and no focus, e.g. a setting only an admin can change. Say why beside it. */
  disabled?: boolean;
}

/**
 * A row of options that sets one value on the same page, with the look of `TabsContainer fill`.
 * Use tabs to switch panels and this to change a value. Arrow keys move and select; only the
 * selected option is in the tab order.
 */
export default function SegmentedControl({
  options,
  value,
  onChange,
  'aria-label': ariaLabel,
  size = 'medium',
  width = 'fill',
  disabled = false,
}: SegmentedControlProps) {
  const { containerRef, indicator } = useSlidingIndicator(options);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const sizeClasses = segmentSizes[size];
  const selectedIndex = options.findIndex((o) => o.value === value);
  // With no match the first option is the way in
  const tabStop = selectedIndex === -1 ? 0 : selectedIndex;

  const move = (to: number) => {
    refs.current[to]?.focus();
    onChange(options[to].value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const current = refs.current.findIndex((el) => el === document.activeElement);
    if (current === -1 || options.length === 0) return;
    const last = options.length - 1;
    const next = {
      ArrowRight: current === last ? 0 : current + 1,
      ArrowDown: current === last ? 0 : current + 1,
      ArrowLeft: current === 0 ? last : current - 1,
      ArrowUp: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    move(next);
  };

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      onKeyDown={handleKeyDown}
      className={segmentTrackClasses(width === 'fill', options.length > 0)}
      style={segmentTrackStyle}
    >
      <SlidingPill indicator={indicator} disabled={disabled} />
      {options.map((option, i) => {
        const selected = i === selectedIndex;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={i === tabStop ? 0 : -1}
            disabled={disabled || undefined}
            data-tab-selected={selected}
            onClick={() => onChange(option.value)}
            className={segmentItemClasses(
              width === 'fill',
              sizeClasses.tab,
              disabled
                ? (selected ? segmentDisabledSelectedClasses : segmentDisabledIdleClasses)
                : (selected ? segmentSelectedClasses : segmentIdleClasses),
              disabled,
            )}
          >
            <div className={`flex flex-col text-center ${sizeClasses.label}`}>
              <span className="whitespace-nowrap">{option.label}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export { SegmentedControl };
