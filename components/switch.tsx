'use client';
import React, { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { drag } from '../internal/drag';
import { layer } from '../internal/layer';
import { runSpring } from '../internal/spring';
import { nextSwitchValue } from '../internal/switch';
import { focusRing, stateTransition } from './sharedStyles';

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** How far the knob goes from off to on, in px: `translate-x-4`, which is 1rem */
const travel = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
/** How far past an end a held knob can be pulled */
const GIVE = 1.6;
/** How far ahead a flick is read, in seconds */
const FLICK = 0.06;
/** The fastest it can be thrown, in travels per second */
const FASTEST = 14;
/** How long the parent has to take a dragged change before the knob goes back, in ms */
const ANSWER = 100;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// The knob's motion. `checked` decides where the knob rests (a class), and this moves it away from there: under a finger,
// and back on a spring. It is written to the element, not to state, so a drag renders nothing.
function useKnob(checked: boolean, canChange: () => boolean, onChange: (next: boolean) => void) {
  const track = useRef<HTMLButtonElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const latest = useRef({ checked, canChange, onChange });
  const motion = useRef<{ offset: number; speed: number; dragging?: boolean; run?: { stop(): void }; held?: ReturnType<typeof layer>; timer?: ReturnType<typeof setTimeout> }>({ offset: 0, speed: 0 });

  const draw = (offset: number) => {
    const m = motion.current;
    m.offset = offset;
    m.held ??= layer(knob.current!);
    m.held.set(`translateX(${offset}px)`);
  };
  const rest = () => {
    const m = motion.current;
    m.run?.stop();
    clearTimeout(m.timer);
    m.run = runSpring({
      from: [m.offset],
      velocity: [m.speed],
      to: [0],
      spring: 'switch',
      precision: 0.05,
      onFrame: ([offset], [speed]) => {
        draw(offset);
        m.speed = speed;
      },
      onEnd: () => m.held?.clear(),
    });
  };

  // The class has moved the knob to its new place: start from where it was seen
  useIsomorphicLayoutEffect(() => {
    if (latest.current.checked === checked) return;
    latest.current.checked = checked;
    draw(motion.current.offset + (checked ? -travel() : travel()));
    // A change while the knob is held leaves it in the hand
    if (!motion.current.dragging) rest();
  }, [checked]);
  useIsomorphicLayoutEffect(() => {
    latest.current = { ...latest.current, canChange, onChange };
  });

  useEffect(() => {
    const m = motion.current;
    let from = 0;
    let began = false;
    const home = () => (latest.current.checked ? travel() : 0);
    const stop = drag(track.current!, {
      axis: 'x',
      atEdge: true,
      canStart: () => latest.current.canChange(),
      onStart: () => {
        m.run?.stop();
        clearTimeout(m.timer);
        m.speed = 0;
        m.dragging = true;
        began = latest.current.checked;
        from = home() + m.offset;
      },
      onMove: (delta) => draw(clamp(from + delta, -GIVE, travel() + GIVE) - home()),
      onEnd: (_, velocity, cancelled) => {
        const fastest = FASTEST * travel();
        m.dragging = false;
        m.speed = clamp(velocity, -fastest, fastest);
        const next = home() + m.offset + velocity * FLICK > travel() / 2;
        // When the app changed it during the drag, a knob left where it started asks for nothing
        if (cancelled || next === latest.current.checked || next === began || !latest.current.canChange()) {
          rest();
          return;
        }
        m.timer = setTimeout(rest, ANSWER);
        latest.current.onChange(next);
      },
    });
    return () => {
      stop();
      m.run?.stop();
      clearTimeout(m.timer);
      m.held?.clear();
      m.held = undefined;
      m.offset = 0;
      m.dragging = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { track, knob };
}

interface SwitchBaseProps {
  /** On the `<button>`. Defaults to a generated id. */
  id?: string;
  checked: boolean;
  /** Called once with the value a press or a drag asks for, on release. The Switch stays controlled: it shows `checked` until the parent changes it. */
  onChange: (next: boolean) => void;
  /** A line under the label. Tied to the switch with `aria-describedby`. */
  description?: string;
  disabled?: boolean;
  /** A change is being saved: the switch keeps its position, shows a spinner in the thumb and ignores presses. Set it from the parent while its request runs. */
  busy?: boolean;
  /** Shown under the row and tied to the switch. The parent sets it and puts `checked` back when a change fails. */
  error?: string;
}

// A visible label, or an `aria-label` when the row's text sits elsewhere
type SwitchProps = SwitchBaseProps &
  ({ label: string; 'aria-label'?: string } | { label?: undefined; 'aria-label': string });

/** A settings row with an on/off switch at the right. A press, a drag of the knob, Space and Enter toggle it. */
export default function Switch({
  id,
  checked,
  onChange,
  label,
  description,
  disabled = false,
  busy = false,
  error,
  'aria-label': ariaLabel,
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const descriptionId = `${switchId}-description`;
  const errorId = `${switchId}-error`;
  const describedBy = [description ? descriptionId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;

  const handleClick = () => {
    const next = nextSwitchValue({ checked, busy, disabled });
    if (next !== undefined) onChange(next);
  };
  const { track: trackRef, knob: knobRef } = useKnob(checked, () => !busy && !disabled, onChange);

  const track = disabled
    ? checked
      ? 'bg-fg-disabled border-transparent'
      : 'border-fg-disabled'
    : checked
      ? 'bg-accent-main border-transparent'
      : 'border-fg-secondary';
  const thumb = disabled
    ? checked
      ? 'bg-fg-contrast'
      : 'bg-fg-disabled'
    : checked
      ? 'bg-accent-contrast'
      : 'bg-fg-secondary';
  // The spinner takes the color of the track behind the thumb
  const spinner = checked && !disabled ? 'text-accent-main' : 'text-background-default';

  return (
    <div className="flex flex-col w-full">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col min-w-0">
          {label && (
            <label
              htmlFor={switchId}
              className={`text-body1 ${disabled ? 'text-fg-disabled cursor-not-allowed' : 'text-fg-primary cursor-pointer'}`}
            >
              {label}
            </label>
          )}
          {description && (
            <p id={descriptionId} className={`text-body2 ${disabled ? 'text-fg-disabled' : 'text-fg-secondary'}`}>
              {description}
            </p>
          )}
        </div>
        <button
          ref={trackRef}
          type="button"
          role="switch"
          id={switchId}
          aria-checked={checked}
          aria-label={ariaLabel}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          aria-busy={busy || undefined}
          disabled={disabled}
          onClick={handleClick}
          className={`relative flex flex-shrink-0 items-center w-10 h-6 px-0.5 touch-pan-y rounded-full border-2 ${stateTransition} ${focusRing} ${track} ${
            disabled ? 'cursor-not-allowed' : busy ? 'cursor-wait' : 'cursor-pointer'
          }`}
        >
          <span
            ref={knobRef}
            aria-hidden="true"
            className={`flex items-center justify-center w-4 h-4 rounded-full ${thumb} ${
              checked ? 'translate-x-4' : 'translate-x-0'
            }`}
          >
            {busy && (
              // A spinner keeps turning under reduced motion, as LoadingSmall does: a still ring reads as stuck
              <span
                className={`w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin ${spinner}`}
              />
            )}
          </span>
        </button>
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-error-text text-body2">
          {error}
        </p>
      )}
    </div>
  );
}

export { Switch };
