'use client';
import React, { useEffect, useId, useRef, useState } from 'react';
import NextLink from 'next/link';
import { Search, SearchX } from 'lucide-react';
import Modal from './modal';
import TextField from './textField';
import Button from './button';
import EmptyBox from './emptyBox';
import Menu from './menu';
import IconSlot from './iconSlot';
import { formatCount } from './formatNumber';
import { focusRing, stateTransition } from './sharedStyles';
import { comboboxKey, comboboxProps } from '../internal/combobox';
import { highlightParts } from '../internal/highlight';
var SLOW_MS = 300;
var MAX_RECENT = 6;
function Marked(_a) {
    var text = _a.text, query = _a.query;
    return (<>
      {highlightParts(text, query).map(function (part, i) {
            return part.match ? (<mark key={i} className="rounded-inline bg-accent-main text-accent-contrast">{part.text}</mark>) : (<React.Fragment key={i}>{part.text}</React.Fragment>);
        })}
    </>);
}
/**
 * Site search in a Modal: the field first, then the results in groups. Focus stays in the field; the arrows move the
 * highlight, Enter follows the highlighted link, and Escape closes. One polite status says the count, 'Searching'
 * after 300 ms of waiting, that nothing matched, or that search failed. The caller fetches and passes the results.
 */
export default function SearchDialog(_a) {
    var isOpen = _a.isOpen, onClose = _a.onClose, query = _a.query, onQueryChange = _a.onQueryChange, groups = _a.groups, status = _a.status, onRetry = _a.onRetry, _b = _a.recent, recent = _b === void 0 ? [] : _b, _c = _a["aria-label"], ariaLabel = _c === void 0 ? 'Search' : _c, _d = _a.placeholder, placeholder = _d === void 0 ? 'Search' : _d;
    var uid = useId();
    var fieldId = "".concat(uid, "-field");
    var listId = "".concat(uid, "-results");
    var optionId = function (i) { return "".concat(uid, "-option-").concat(i); };
    var words = query.trim();
    var typed = words !== '';
    // The last results stay on screen while the next ones load
    var lastGroups = useRef(groups);
    if (status !== 'loading')
        lastGroups.current = groups;
    var shown = !typed
        ? recent.length > 0
            ? [{ label: 'Recent', items: recent.slice(0, MAX_RECENT) }]
            : []
        : status === 'error'
            ? []
            : status === 'loading'
                ? lastGroups.current
                : groups;
    var options = shown.flatMap(function (g) { return g.items; });
    var listOpen = options.length > 0;
    var _e = useState(0), active = _e[0], setActive = _e[1];
    var at = Math.min(active, Math.max(options.length - 1, 0));
    useEffect(function () { return setActive(0); }, [query]);
    // 'Searching' only once a reply takes longer than 300 ms, so a fast one does not flash it
    var _f = useState(false), slow = _f[0], setSlow = _f[1];
    useEffect(function () {
        if (status !== 'loading') {
            setSlow(false);
            return;
        }
        var timer = setTimeout(function () { return setSlow(true); }, SLOW_MS);
        return function () { return clearTimeout(timer); };
    }, [status, query]);
    var failed = typed && status === 'error';
    var empty = typed && status === 'done' && options.length === 0;
    var count = options.length;
    // Until 'Searching' is due the status keeps its words, so it says nothing new
    var lastStatus = useRef('');
    var statusText = lastStatus.current;
    if (!(status === 'loading' && !slow)) {
        statusText = failed
            ? 'Search is not working right now.'
            : status === 'loading'
                ? 'Searching'
                : !typed || status === 'idle'
                    ? ''
                    : empty
                        ? "No results for \"".concat(words, "\"")
                        : "".concat(formatCount(count), " ").concat(count === 1 ? 'result' : 'results');
    }
    lastStatus.current = statusText;
    // The status keeps its old visibility with its old words, so the old words never show
    var lastHidden = useRef(true);
    var hideStatus = lastHidden.current;
    if (!(status === 'loading' && !slow))
        hideStatus = failed || empty || !statusText;
    lastHidden.current = hideStatus;
    // Keep the highlighted row in view as the arrows move it
    var activeId = listOpen ? optionId(at) : undefined;
    useEffect(function () {
        var _a, _b;
        if (activeId)
            (_b = (_a = document.getElementById(activeId)) === null || _a === void 0 ? void 0 : _a.scrollIntoView) === null || _b === void 0 ? void 0 : _b.call(_a, { block: 'nearest' });
    }, [activeId]);
    var focusField = function () { var _a; return (_a = document.getElementById(fieldId)) === null || _a === void 0 ? void 0 : _a.focus(); };
    function keyDown(e) {
        var _a;
        var action = comboboxKey({ key: e.key, isComposing: e.nativeEvent.isComposing, keyCode: e.keyCode }, at, count);
        if (!action)
            return;
        e.preventDefault();
        if ('move' in action)
            setActive(action.move);
        else
            (_a = document.getElementById(optionId(action.pick))) === null || _a === void 0 ? void 0 : _a.click();
    }
    var index = -1;
    return (<Modal isOpen={isOpen} onClose={onClose} size="medium" initialFocus="body" aria-label={ariaLabel} placement="top">
      <div className="flex flex-col gap-medium">
        <TextField id={fieldId} type="search" aria-label={ariaLabel} placeholder={placeholder} value={query} onChange={function (e) { return onQueryChange(e.target.value); }} onKeyDown={keyDown} {...comboboxProps({ listId: listId, open: listOpen, activeId: activeId })}/>
        {/* The empty and error boxes show their own words, so the status is read but not shown twice */}
        <p role="status" className={hideStatus ? 'sr-only' : 'text-caption text-fg-secondary'}>
          {statusText}
        </p>
        {failed ? (<EmptyBox size="small" icon={SearchX} text="Search is not working right now." secondText="Check your connection, then try again." action={<Button size="medium" type="secondary" state="enabled" label="Try Again" onClickButton={function () {
                    focusField();
                    onRetry === null || onRetry === void 0 ? void 0 : onRetry();
                }}/>}/>) : empty ? (<EmptyBox size="small" icon={Search} text={"No results for \"".concat(words, "\"")} secondText="Check the spelling, or search for fewer words." action={<Button size="medium" type="secondary" state="enabled" label="Clear Search" onClickButton={function () {
                    focusField();
                    onQueryChange('');
                }}/>}/>) : (listOpen && (
        // On a phone the list scrolls under the field, which stays put
        <div aria-busy={status === 'loading' || undefined} className="max-h-[60dvh] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
              <Menu role="listbox" id={listId} aria-label={typed ? 'Results' : 'Recent'} width="100%">
                {shown.map(function (group, gi) { return (<div key={gi} role="group" aria-labelledby={"".concat(uid, "-group-").concat(gi)}>
                    <div id={"".concat(uid, "-group-").concat(gi)} className="px-2 pb-1 pt-2 text-caption text-fg-secondary">
                      {group.label}
                    </div>
                    {group.items.map(function (item) {
                    index += 1;
                    var i = index;
                    return (<NextLink key={item.id} id={optionId(i)} role="option" aria-selected={i === at} tabIndex={-1} onClick={onClose} onMouseMove={function () { return setActive(i); }} className={"flex items-start gap-2 rounded-control p-2 text-left ".concat(stateTransition, " ").concat(focusRing, " hover:bg-background-accent200 ").concat(i === at ? 'bg-background-accent200' : '')} href={item.href}>
                          <IconSlot icon={item.iconName} className="size-5 shrink-0 text-fg-secondary"/>
                          <span className="flex min-w-0 flex-col">
                            <span className="text-body2 text-fg-primary">
                              <Marked text={item.title} query={words}/>
                            </span>
                            {item.secondLabel && <span className="truncate text-caption text-fg-secondary">{item.secondLabel}</span>}
                            {item.excerpt && (<span className="line-clamp-2 text-caption text-fg-secondary">
                                <Marked text={item.excerpt} query={words}/>
                              </span>)}
                          </span>
                        </NextLink>);
                })}
                  </div>); })}
              </Menu>
            </div>))}
      </div>
    </Modal>);
}
export { SearchDialog };
