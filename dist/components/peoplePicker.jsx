'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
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
// Module-level so the options keep one identity, as in Select
var popperOptions = {
    placement: 'bottom-start',
    modifiers: [
        { name: 'offset', options: { offset: [0, 4] } },
        {
            name: 'sameWidth',
            enabled: true,
            phase: 'beforeWrite',
            requires: ['computeStyles'],
            fn: function (_a) {
                var state = _a.state;
                state.styles.popper.width = "".concat(state.rects.reference.width, "px");
            },
            effect: function (_a) {
                var state = _a.state;
                state.elements.popper.style.width = "".concat(state.elements.reference.offsetWidth, "px");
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
var PeoplePicker = React.forwardRef(function PeoplePicker(_a, ref) {
    var _b, _c;
    var id = _a.id, label = _a.label, people = _a.people, value = _a.value, onChange = _a.onChange, query = _a.query, onQueryChange = _a.onQueryChange, _d = _a.allowEmail, allowEmail = _d === void 0 ? false : _d, emailNote = _a.emailNote, _e = _a.noMatchText, noMatchText = _e === void 0 ? 'No one matches.' : _e, helperText = _a.helperText, _f = _a.error, error = _f === void 0 ? false : _f, errorText = _a.errorText, _g = _a.readOnly, readOnly = _g === void 0 ? false : _g, _h = _a.disabled, disabled = _h === void 0 ? false : _h, placeholder = _a.placeholder;
    var _j = useState(false), focused = _j[0], setFocused = _j[1];
    // Escape closes the list until the text changes
    var _k = useState(false), dismissed = _k[0], setDismissed = _k[1];
    var _l = useState(0), active = _l[0], setActive = _l[1];
    var _m = useState(''), status = _m[0], setStatus = _m[1];
    // The chip that is the Tab stop: the last one, until the arrows move along the chips
    var _o = useState(null), chipStop = _o[0], setChipStop = _o[1];
    var inputRef = useRef(null);
    var setInput = useCallback(function (el) {
        inputRef.current = el;
        if (typeof ref === 'function')
            ref(el);
        else if (ref)
            ref.current = el;
    }, [ref]);
    var chipButtons = useRef([]);
    // Where focus goes after the next render, once the chip it goes to is on screen (or gone)
    var focusNext = useRef(undefined);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var _p = useState(null), boxElement = _p[0], setBoxElement = _p[1];
    var _q = useState(null), listElement = _q[0], setListElement = _q[1];
    var _r = usePopper(boxElement, listElement, popperOptions), styles = _r.styles, attributes = _r.attributes;
    var typed = query.trim();
    var pickedIds = value.map(function (p) { return p.id; });
    var found = matchPeople(people, typed, pickedIds);
    var address = typed.toLowerCase();
    // An address that is no one's: a row of its own. Someone in `people` with that address is found above.
    var newAddress = allowEmail && looksLikeEmail(typed) && !pickedIds.includes(address) && !people.some(function (p) { var _a; return ((_a = p.email) !== null && _a !== void 0 ? _a : '').toLowerCase() === address; })
        ? { id: address, name: address, email: address, isAddress: true }
        : null;
    var rows = newAddress ? __spreadArray(__spreadArray([], found, true), [newAddress], false) : found;
    var canPick = function (row) { return row !== undefined && !row.unavailable; };
    var showing = focused && !dismissed && !readOnly && !disabled && typed !== '';
    var open = showing && rows.length > 0;
    var noMatch = showing && rows.length === 0;
    var _s = useOverlayTransition(open || noMatch), mounted = _s.mounted, visible = _s.visible;
    // The highlight sits on a row that can be picked, or on none
    var firstPickable = rows.findIndex(canPick);
    var activeIndex = canPick(rows[active]) ? active : firstPickable;
    var listId = "".concat(id, "-list");
    var optionId = function (index) { return "".concat(id, "-option-").concat(index); };
    var errorId = "".concat(id, "-error");
    var helperId = "".concat(id, "-helper");
    var describedBy = error ? errorId : helperText ? helperId : undefined;
    useEffect(function () {
        if (noMatch)
            setStatus(noMatchText);
    }, [noMatch, noMatchText]);
    // Keep the highlighted row scrolled into view
    useEffect(function () {
        var _a;
        if (open && activeIndex >= 0)
            (_a = document.getElementById(optionId(activeIndex))) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: 'nearest' });
    }, [open, activeIndex]); // eslint-disable-line react-hooks/exhaustive-deps
    var changeQuery = function (next) {
        onQueryChange(next);
        setDismissed(false);
        setActive(0);
    };
    var add = function (picked) {
        var fresh = picked.filter(function (p, i) { return !pickedIds.includes(p.id) && picked.findIndex(function (other) { return other.id === p.id; }) === i; });
        if (fresh.length === 0)
            return;
        onChange(__spreadArray(__spreadArray([], value, true), fresh, true));
        setChipStop(null);
        setStatus(fresh.length === 1 ? "".concat(fresh[0].name, " added.") : "".concat(fresh.length, " people added."));
    };
    var pick = function (row) {
        if (!canPick(row))
            return;
        add([row]);
        changeQuery('');
    };
    // An address becomes the chip of the person in `people` who has it, or a chip of its own
    var fromAddress = function (text) {
        var lower = text.toLowerCase();
        var person = people.find(function (p) { var _a; return ((_a = p.email) !== null && _a !== void 0 ? _a : '').toLowerCase() === lower; });
        if (person)
            return person.unavailable ? null : person;
        return { id: lower, name: lower, email: lower, isAddress: true };
    };
    var remove = function (index, focusTo) {
        if (readOnly || disabled)
            return;
        var gone = value[index];
        var next = value.filter(function (_, i) { return i !== index; });
        onChange(next);
        setStatus("".concat(gone.name, " removed."));
        // Focus goes to the chip before it, or the one after it. With none left, or after a click, to the field.
        var neighbor = next.length === 0 ? null : Math.max(index - 1, 0);
        setChipStop(focusTo === 'chip' ? neighbor : null);
        focusNext.current = function () { var _a; return (_a = (focusTo === 'chip' && neighbor !== null ? chipButtons.current[neighbor] : inputRef.current)) === null || _a === void 0 ? void 0 : _a.focus(); };
    };
    var focusChip = function (index) {
        var _a;
        setChipStop(index);
        (_a = chipButtons.current[index]) === null || _a === void 0 ? void 0 : _a.focus();
    };
    var handleKeyDown = function (e) {
        // An input method (Korean, Japanese, Chinese) uses Enter and the arrows while it composes: leave them to it
        if (e.nativeEvent.isComposing || e.keyCode === 229)
            return;
        if (readOnly)
            return;
        var atStart = e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === 0;
        if ((e.key === 'Backspace' || e.key === 'ArrowLeft') && atStart && value.length > 0) {
            // The first press only moves to the last chip, so a held key cannot wipe the row
            e.preventDefault();
            focusChip(value.length - 1);
            return;
        }
        if (allowEmail && e.key === ',' && looksLikeEmail(typed)) {
            e.preventDefault();
            var person = fromAddress(typed);
            if (person)
                pick(person);
            return;
        }
        if (!open)
            return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            var step = e.key === 'ArrowDown' ? 1 : -1;
            // Stops at the ends, and skips a row that cannot be picked
            for (var i = activeIndex + step; i >= 0 && i < rows.length; i += step) {
                if (canPick(rows[i])) {
                    setActive(i);
                    break;
                }
            }
        }
        else if (e.key === 'Enter') {
            // With no row to pick, Enter is left alone, so the form around the picker submits
            if (activeIndex < 0)
                return;
            e.preventDefault();
            pick(rows[activeIndex]);
        }
        else if (e.key === 'Escape') {
            // Close only the list: keep this Escape from reaching a Modal's window listener
            e.preventDefault();
            e.stopPropagation();
            setDismissed(true);
        }
    };
    var handlePaste = function (e) {
        if (!allowEmail || readOnly)
            return;
        var addresses = pastedAddresses(e.clipboardData.getData('text'));
        if (!addresses)
            return;
        e.preventDefault();
        add(addresses.map(fromAddress).filter(function (p) { return p !== null; }));
    };
    var handleChipKeyDown = function (e, index) {
        var _a;
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (index > 0)
                focusChip(index - 1);
        }
        else if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (index < value.length - 1)
                focusChip(index + 1);
            else {
                setChipStop(null);
                (_a = inputRef.current) === null || _a === void 0 ? void 0 : _a.focus();
            }
        }
        else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            remove(index, 'chip');
        }
    };
    // The box matches TextField: the same line, radius and 40px height, and the same 1px outline while the input has focus
    var boxState = disabled
        ? 'border-fg-disabled bg-transparent cursor-not-allowed'
        : error
            ? "border-error-main bg-background-default cursor-text ".concat(focused ? 'outline outline-1 outline-offset-2 outline-error-main' : '')
            : "border-fg-disabled bg-background-default cursor-text hover:border-fg-secondary ".concat(focused ? 'outline outline-1 outline-offset-2 outline-fg-primary' : '');
    var stop = chipStop !== null && chipStop < value.length ? chipStop : value.length - 1;
    return (<div className="flex flex-col w-full">
      <label htmlFor={id} className="mb-1 text-body2 text-fg-secondary">{label}</label>
      <div ref={setBoxElement} className={"flex min-h-[40px] w-full flex-wrap items-center gap-1 rounded-control border px-2 py-[5px] ".concat(stateTransition, " ").concat(boxState)} 
    // A press on the box's own padding puts the caret in the field
    onMouseDown={function (e) {
            var _a;
            if (e.target === e.currentTarget) {
                e.preventDefault();
                (_a = inputRef.current) === null || _a === void 0 ? void 0 : _a.focus();
            }
        }}>
        {value.length > 0 && (<ul role="list" aria-label="Picked people" className="contents">
            {value.map(function (p, i) { return (<li key={p.id} className="inline-flex h-7 max-w-[16rem] items-center gap-1.5 rounded-control bg-background-accent200 pl-1 pr-0.5 text-body2 text-fg-primary">
                {/* The face sits beside the same name, so it is hidden from a screen reader. An address shows an @ mark, so the two kinds differ by more than color. */}
                {p.isAddress ? <UserImage userHandle={p.name} icon={AtSign} size={20} decorative/> : <UserImage userHandle={p.name} userImgUrl={p.imgUrl} size={20} decorative/>}
                <span className="truncate">{p.name}</span>
                <button ref={function (el) { chipButtons.current[i] = el; }} type="button" aria-label={"Remove ".concat(p.name)} tabIndex={i === stop && !disabled ? 0 : -1} disabled={disabled} aria-disabled={readOnly || undefined} className={"flex size-6 shrink-0 items-center justify-center rounded-control text-fg-secondary ".concat(disabled ? 'cursor-not-allowed' : readOnly ? '' : "cursor-pointer hover:bg-background-accent300 hover:text-fg-primary ".concat(stateTransition), " ").concat(focusRing)} onClick={function () { return remove(i, 'field'); }} onKeyDown={function (e) { return handleChipKeyDown(e, i); }}>
                  <X className="size-4" strokeWidth={2} aria-hidden/>
                </button>
              </li>); })}
          </ul>)}
        <input ref={setInput} id={id} type="text" className={"min-w-[4rem] flex-1 bg-transparent py-[3px] text-body1 leading-[1.375rem] outline-none placeholder:text-fg-disabled ".concat(disabled ? 'cursor-not-allowed text-fg-disabled' : 'text-fg-primary')} value={query} placeholder={value.length === 0 ? placeholder : undefined} disabled={disabled} readOnly={readOnly} autoComplete="off" spellCheck={false} aria-invalid={error || undefined} aria-describedby={describedBy} {...comboboxProps({ listId: listId, open: open, activeId: activeIndex >= 0 ? optionId(activeIndex) : undefined })} onChange={function (e) { return changeQuery(e.target.value); }} onKeyDown={handleKeyDown} onPaste={handlePaste} onFocus={function () { return setFocused(true); }} onBlur={function () { return setFocused(false); }}/>
      </div>
      {error && <p id={errorId} className="mt-1 text-error-text text-body2">{errorText}</p>}
      {!error && helperText && <p id={helperId} className="mt-1 text-fg-secondary text-body2">{helperText}</p>}
      <span role="status" className="sr-only">{status}</span>

      {/* The list: portaled to the body and placed by Popper, as Select's is, so a Modal's scroll box cannot clip it */}
      {mounted && createPortal(<div ref={setListElement} style={styles.popper} {...attributes.popper} className="z-[var(--os-z-overlay)]" 
        // A press on a row keeps focus in the field
        onMouseDown={function (e) { return e.preventDefault(); }}>
          <div className={"".concat(((_c = (_b = attributes.popper) === null || _b === void 0 ? void 0 : _b['data-popper-placement']) === null || _c === void 0 ? void 0 : _c.startsWith('top')) ? 'origin-bottom' : 'origin-top', " ").concat(overlayTransition, " ").concat(visible ? overlayVisible : overlayHidden)}>
            {rows.length > 0 ? (<Menu role="listbox" id={listId} aria-label={label} width="100%" className="max-h-[320px] overflow-y-auto">
                {rows.map(function (row, i) { return (<MenuItem key={row.id} id={optionId(i)} role="option" tabIndex={-1} size="small" isActive={i === activeIndex} aria-selected={i === activeIndex} disabled={Boolean(row.unavailable)} icon={row.isAddress ? <UserImage userHandle={row.name} icon={AtSign} size={20} decorative/> : <UserImage userHandle={row.name} userImgUrl={row.imgUrl} size={20} decorative/>} label={row.name} 
                // A person known only by an address has it as their name: it is not shown twice
                secondLabel={row.isAddress ? emailNote : row.email !== row.name ? row.email : undefined} tag={row.unavailable ? { label: row.unavailable, variant: 'textOnly' } : undefined} onClick={function () { return pick(row); }} className="w-full"/>); })}
              </Menu>) : (
            // Words, not an option: the field's status line says them too
            <Menu width="100%">
                <div className="px-2 py-1.5 text-body2 text-fg-secondary">{noMatchText}</div>
              </Menu>)}
          </div>
        </div>, document.body)}
    </div>);
});
PeoplePicker.displayName = 'PeoplePicker';
export default PeoplePicker;
export { PeoplePicker };
