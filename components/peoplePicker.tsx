'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePopper } from 'react-popper';
import { AtSign, X } from 'lucide-react';
import Menu from './menu';
import MenuItem from './menuItem';
import UserImage from './userImage';
import { focusRing, overlayHidden, overlayTransition, overlayVisible, stateTransition } from './sharedStyles';
import { useOverlayTransition } from './useOverlayTransition';
import { comboboxProps } from '../internal/combobox';
import { looksLikeEmail, matchPeople, pastedAddresses } from '../internal/people';

export interface PickerPerson {
  id: string;
  name: string;
  email?: string;
  imgUrl?: string;
  /**
   * Why this person cannot be picked, in a word or two, such as 'Has access'. The list still shows them, greyed,
   * with these words, so nobody concludes they are missing. The arrows skip the row.
   */
  unavailable?: string;
  /** Set by the picker on an address that matches no one in `people` (with `allowEmail`). Its `id`, `name` and `email` are the address. */
  isAddress?: boolean;
}

interface PeoplePickerProps {
  /** The field's id. The label points at it, and the list and the help text take their ids from it. */
  id: string;
  label: string;
  /**
   * Everyone who can be found. The picker finds the matches itself: a word of the name starts with what was
   * typed, or the email does. It shows at most 8, and leaves out the people already picked. For a workspace too
   * large to hold, pass the server's matches for the current `query`.
   */
  people: PickerPerson[];
  /** Who is picked, in order. Each one shows as a chip in the field. */
  value: PickerPerson[];
  onChange: (value: PickerPerson[]) => void;
  /** The text being typed. The caller holds it, so it can clear it, or show a problem with text left in the field. */
  query: string;
  onQueryChange: (query: string) => void;
  /**
   * Also takes the address of someone who is not in `people`, such as a person outside the workspace in a
   * share dialog. A typed address that matches no one shows as a row of its own. Enter or a comma makes it a
   * chip, and a paste of several addresses makes a chip for each. Default false: only people in `people`.
   */
  allowEmail?: boolean;
  /** With `allowEmail`: the line under an address that matches no one, such as 'Not in Acme. They get an invite.' */
  emailNote?: string;
  /** Shown in place of the list when nothing matches. Default 'No one matches.' */
  noMatchText?: string;
  /** A caption under the field. While `error` is true the error text replaces it. */
  helperText?: string;
  error?: boolean;
  /** Message shown under the field when `error` is true */
  errorText?: string;
  /** The field keeps focus and its normal colors, but nothing can be typed, picked or removed: while a request runs. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Shown while nothing is picked and nothing is typed */
  placeholder?: string;
}

// Module-level so the options keep one identity, as in Select
const popperOptions: Parameters<typeof usePopper>[2] = {
  placement: 'bottom-start',
  modifiers: [
    { name: 'offset', options: { offset: [0, 4] } },
    {
      name: 'sameWidth',
      enabled: true,
      phase: 'beforeWrite',
      requires: ['computeStyles'],
      fn: ({ state }) => {
        state.styles.popper.width = `${state.rects.reference.width}px`;
      },
      effect: ({ state }) => {
        state.elements.popper.style.width = `${(state.elements.reference as HTMLElement).offsetWidth}px`;
      },
    },
  ],
};

/**
 * A field that suggests people as you type and holds a chip for each one picked. Focus stays in the field: it is
 * a combobox that points at the list, as in the case 'Mention list'. Up and Down move the highlight, Enter picks,
 * Escape closes the list only, and Tab moves on without picking. In an empty field Backspace moves to the last
 * chip, and a second press removes it; Left and Right move along the chips. One hidden status line says each
 * change. A ref lands on the `<input>`, so a screen can put focus back in the field.
 */
const PeoplePicker = React.forwardRef<HTMLInputElement, PeoplePickerProps>(function PeoplePicker({
  id,
  label,
  people,
  value,
  onChange,
  query,
  onQueryChange,
  allowEmail = false,
  emailNote,
  noMatchText = 'No one matches.',
  helperText,
  error = false,
  errorText,
  readOnly = false,
  disabled = false,
  placeholder,
}, ref) {
  const [focused, setFocused] = useState(false);
  // Escape closes the list until the text changes
  const [dismissed, setDismissed] = useState(false);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState('');
  // The chip that is the Tab stop: the last one, until the arrows move along the chips
  const [chipStop, setChipStop] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const setInput = useCallback((el: HTMLInputElement | null) => {
    inputRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  }, [ref]);
  const chipButtons = useRef<(HTMLButtonElement | null)[]>([]);
  // Where focus goes after the next render, once the chip it goes to is on screen (or gone)
  const focusNext = useRef<(() => void) | undefined>(undefined);
  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const [boxElement, setBoxElement] = useState<HTMLDivElement | null>(null);
  const [listElement, setListElement] = useState<HTMLDivElement | null>(null);
  const { styles, attributes } = usePopper(boxElement, listElement, popperOptions);

  const typed = query.trim();
  const pickedIds = value.map((p) => p.id);
  const found = matchPeople(people, typed, pickedIds);
  const address = typed.toLowerCase();
  // An address that is no one's: a row of its own. Someone in `people` with that address is found above.
  const newAddress =
    allowEmail && looksLikeEmail(typed) && !pickedIds.includes(address) && !people.some((p) => (p.email ?? '').toLowerCase() === address)
      ? { id: address, name: address, email: address, isAddress: true }
      : null;
  const rows: PickerPerson[] = newAddress ? [...found, newAddress] : found;
  const canPick = (row: PickerPerson | undefined) => row !== undefined && !row.unavailable;
  const showing = focused && !dismissed && !readOnly && !disabled && typed !== '';
  const open = showing && rows.length > 0;
  const noMatch = showing && rows.length === 0;
  const { mounted, visible } = useOverlayTransition(open || noMatch);
  // The highlight sits on a row that can be picked, or on none
  const firstPickable = rows.findIndex(canPick);
  const activeIndex = canPick(rows[active]) ? active : firstPickable;

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;

  useEffect(() => {
    if (noMatch) setStatus(noMatchText);
  }, [noMatch, noMatchText]);

  // Keep the highlighted row scrolled into view
  useEffect(() => {
    if (open && activeIndex >= 0) document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeQuery = (next: string) => {
    onQueryChange(next);
    setDismissed(false);
    setActive(0);
  };

  const add = (picked: PickerPerson[]) => {
    const fresh = picked.filter((p, i) => !pickedIds.includes(p.id) && picked.findIndex((other) => other.id === p.id) === i);
    if (fresh.length === 0) return;
    onChange([...value, ...fresh]);
    setChipStop(null);
    setStatus(fresh.length === 1 ? `${fresh[0].name} added.` : `${fresh.length} people added.`);
  };

  const pick = (row: PickerPerson) => {
    if (!canPick(row)) return;
    add([row]);
    changeQuery('');
  };

  // An address becomes the chip of the person in `people` who has it, or a chip of its own
  const fromAddress = (text: string): PickerPerson | null => {
    const lower = text.toLowerCase();
    const person = people.find((p) => (p.email ?? '').toLowerCase() === lower);
    if (person) return person.unavailable ? null : person;
    return { id: lower, name: lower, email: lower, isAddress: true };
  };

  const remove = (index: number, focusTo: 'field' | 'chip') => {
    if (readOnly || disabled) return;
    const gone = value[index];
    const next = value.filter((_, i) => i !== index);
    onChange(next);
    setStatus(`${gone.name} removed.`);
    // Focus goes to the chip before it, or the one after it. With none left, or after a click, to the field.
    const neighbor = next.length === 0 ? null : Math.max(index - 1, 0);
    setChipStop(focusTo === 'chip' ? neighbor : null);
    focusNext.current = () => (focusTo === 'chip' && neighbor !== null ? chipButtons.current[neighbor] : inputRef.current)?.focus();
  };

  const focusChip = (index: number) => {
    setChipStop(index);
    chipButtons.current[index]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // An input method (Korean, Japanese, Chinese) uses Enter and the arrows while it composes: leave them to it
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (readOnly) return;
    const atStart = e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === 0;
    if ((e.key === 'Backspace' || e.key === 'ArrowLeft') && atStart && value.length > 0) {
      // The first press only moves to the last chip, so a held key cannot wipe the row
      e.preventDefault();
      focusChip(value.length - 1);
      return;
    }
    if (allowEmail && e.key === ',' && looksLikeEmail(typed)) {
      e.preventDefault();
      const person = fromAddress(typed);
      if (person) pick(person);
      return;
    }
    if (!open) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      // Stops at the ends, and skips a row that cannot be picked
      for (let i = activeIndex + step; i >= 0 && i < rows.length; i += step) {
        if (canPick(rows[i])) {
          setActive(i);
          break;
        }
      }
    } else if (e.key === 'Enter') {
      // With no row to pick, Enter is left alone, so the form around the picker submits
      if (activeIndex < 0) return;
      e.preventDefault();
      pick(rows[activeIndex]);
    } else if (e.key === 'Escape') {
      // Close only the list: keep this Escape from reaching a Modal's window listener
      e.preventDefault();
      e.stopPropagation();
      setDismissed(true);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (!allowEmail || readOnly) return;
    const addresses = pastedAddresses(e.clipboardData.getData('text'));
    if (!addresses) return;
    e.preventDefault();
    add(addresses.map(fromAddress).filter((p): p is PickerPerson => p !== null));
  };

  const handleChipKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (index > 0) focusChip(index - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (index < value.length - 1) focusChip(index + 1);
      else {
        setChipStop(null);
        inputRef.current?.focus();
      }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      remove(index, 'chip');
    }
  };

  // The box matches TextField: the same line, radius and 40px height, and the same 1px outline while the input has focus
  const boxState = disabled
    ? 'border-fg-disabled bg-transparent cursor-not-allowed'
    : error
      ? `border-error-main bg-background-default cursor-text ${focused ? 'outline outline-1 outline-offset-2 outline-error-main' : ''}`
      : `border-fg-disabled bg-background-default cursor-text hover:border-fg-secondary ${focused ? 'outline outline-1 outline-offset-2 outline-fg-primary' : ''}`;
  const stop = chipStop !== null && chipStop < value.length ? chipStop : value.length - 1;

  return (
    <div className="flex flex-col w-full">
      <label htmlFor={id} className="mb-1 text-body2 text-fg-secondary">{label}</label>
      <div
        ref={setBoxElement}
        className={`flex min-h-[40px] w-full flex-wrap items-center gap-1 rounded-control border px-2 py-[5px] ${stateTransition} ${boxState}`}
        // A press on the box's own padding puts the caret in the field
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            e.preventDefault();
            inputRef.current?.focus();
          }
        }}
      >
        {value.length > 0 && (
          <ul role="list" aria-label="Picked people" className="contents">
            {value.map((p, i) => (
              <li key={p.id} className="inline-flex h-7 max-w-[16rem] items-center gap-1.5 rounded-control bg-background-accent200 pl-1 pr-0.5 text-body2 text-fg-primary">
                {/* The face sits beside the same name, so it is hidden from a screen reader. An address shows an @ mark, so the two kinds differ by more than color. */}
                {p.isAddress ? <UserImage userHandle={p.name} icon={AtSign} size={20} decorative /> : <UserImage userHandle={p.name} userImgUrl={p.imgUrl} size={20} decorative />}
                <span className="truncate">{p.name}</span>
                <button
                  ref={(el) => { chipButtons.current[i] = el; }}
                  type="button"
                  aria-label={`Remove ${p.name}`}
                  tabIndex={i === stop && !disabled ? 0 : -1}
                  disabled={disabled}
                  aria-disabled={readOnly || undefined}
                  className={`flex size-6 shrink-0 items-center justify-center rounded-control text-fg-secondary ${disabled ? 'cursor-not-allowed' : readOnly ? '' : `cursor-pointer hover:bg-background-accent300 hover:text-fg-primary ${stateTransition}`} ${focusRing}`}
                  onClick={() => remove(i, 'field')}
                  onKeyDown={(e) => handleChipKeyDown(e, i)}
                >
                  <X className="size-4" strokeWidth={2} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={setInput}
          id={id}
          type="text"
          className={`min-w-[4rem] flex-1 bg-transparent py-[3px] text-body1 leading-[1.375rem] outline-none placeholder:text-fg-disabled ${disabled ? 'cursor-not-allowed text-fg-disabled' : 'text-fg-primary'}`}
          value={query}
          placeholder={value.length === 0 ? placeholder : undefined}
          disabled={disabled}
          readOnly={readOnly}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error || undefined}
          aria-describedby={describedBy}
          {...comboboxProps({ listId, open, activeId: activeIndex >= 0 ? optionId(activeIndex) : undefined })}
          onChange={(e) => changeQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </div>
      {error && <p id={errorId} className="mt-1 text-error-text text-body2">{errorText}</p>}
      {!error && helperText && <p id={helperId} className="mt-1 text-fg-secondary text-body2">{helperText}</p>}
      <span role="status" className="sr-only">{status}</span>

      {/* The list: portaled to the body and placed by Popper, as Select's is, so a Modal's scroll box cannot clip it */}
      {mounted && createPortal(
        <div
          ref={setListElement}
          style={styles.popper}
          {...attributes.popper}
          className="z-[var(--os-z-overlay)]"
          // A press on a row keeps focus in the field
          onMouseDown={(e) => e.preventDefault()}
        >
          <div className={`${attributes.popper?.['data-popper-placement']?.startsWith('top') ? 'origin-bottom' : 'origin-top'} ${overlayTransition} ${visible ? overlayVisible : overlayHidden}`}>
            {rows.length > 0 ? (
              <Menu role="listbox" id={listId} aria-label={label} width="100%" className="max-h-[320px] overflow-y-auto">
                {rows.map((row, i) => (
                  <MenuItem
                    key={row.id}
                    id={optionId(i)}
                    role="option"
                    tabIndex={-1}
                    size="small"
                    isActive={i === activeIndex}
                    aria-selected={i === activeIndex}
                    disabled={Boolean(row.unavailable)}
                    icon={row.isAddress ? <UserImage userHandle={row.name} icon={AtSign} size={20} decorative /> : <UserImage userHandle={row.name} userImgUrl={row.imgUrl} size={20} decorative />}
                    label={row.name}
                    // A person known only by an address has it as their name: it is not shown twice
                    secondLabel={row.isAddress ? emailNote : row.email !== row.name ? row.email : undefined}
                    tag={row.unavailable ? { label: row.unavailable, variant: 'textOnly' } : undefined}
                    onClick={() => pick(row)}
                    className="w-full"
                  />
                ))}
              </Menu>
            ) : (
              // Words, not an option: the field's status line says them too
              <Menu width="100%">
                <div className="px-2 py-1.5 text-body2 text-fg-secondary">{noMatchText}</div>
              </Menu>
            )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
});

PeoplePicker.displayName = 'PeoplePicker';

export default PeoplePicker;
export { PeoplePicker };
