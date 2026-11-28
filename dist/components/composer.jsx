'use client';
import React, { useCallback, useEffect, useRef } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import IconButton from './iconButton';
import { Cluster } from './layout';
import { stateTransition } from './sharedStyles';
import { fitToContent } from '../internal/autoGrow';
import { isComposing, shouldSubmit } from '../internal/composer';
// The message box: a text area with its tools inside one border. Enter sends, Shift+Enter adds a line,
// and Enter that confirms an input method's text (Korean, Japanese, Chinese) does neither.
export default function Composer(_a) {
    var id = _a.id, value = _a.value, onChange = _a.onChange, onSubmit = _a.onSubmit, placeholder = _a.placeholder, ariaLabel = _a["aria-label"], _b = _a.disabled, disabled = _b === void 0 ? false : _b, _c = _a.maxRows, maxRows = _c === void 0 ? 6 : _c, _d = _a.autoFocus, autoFocus = _d === void 0 ? false : _d, above = _a.above, tools = _a.tools, _e = _a.sendLabel, sendLabel = _e === void 0 ? 'Send' : _e, _f = _a.sending, sending = _f === void 0 ? false : _f, onStop = _a.onStop, _g = _a.stopLabel, stopLabel = _g === void 0 ? 'Stop' : _g, onKeyDown = _a.onKeyDown;
    var textareaRef = useRef(null);
    // Between compositionstart and compositionend
    var composingRef = useRef(false);
    var adjustHeight = useCallback(function () {
        if (textareaRef.current)
            fitToContent(textareaRef.current, maxRows);
    }, [maxRows]);
    // Also re-measure when the value changes from outside (e.g. cleared after submit)
    useEffect(function () {
        adjustHeight();
    }, [adjustHeight, value]);
    var canSend = value.trim() !== '' && !disabled && !sending;
    var handleKeyDown = function (e) {
        if (onKeyDown)
            onKeyDown(e);
        if (e.defaultPrevented || e.key !== 'Enter')
            return;
        var composing = isComposing({
            composing: composingRef.current,
            nativeIsComposing: e.nativeEvent.isComposing,
            keyCode: e.keyCode,
        });
        if (e.shiftKey || composing)
            return; // A new line, or the input method's Enter
        e.preventDefault(); // Enter never adds a line, even when there is nothing to send
        if (shouldSubmit({ key: e.key, shiftKey: e.shiftKey, isComposing: composing, value: value, disabled: disabled, sending: sending }))
            onSubmit();
    };
    var boxClasses = disabled
        ? 'bg-transparent border-fg-disabled'
        : "bg-background-default border-fg-disabled\n      hover:border-fg-secondary\n      focus-within:outline focus-within:outline-1 focus-within:outline-offset-2 focus-within:outline-fg-primary";
    var textClasses = disabled ? 'text-fg-disabled cursor-not-allowed' : 'text-fg-primary';
    var control = onStop ? (<IconButton color="primary" state="enabled" size="small" icon={Square} ariaLabel={stopLabel} onClick={onStop}/>) : (<IconButton color="primary" state={canSend || sending ? 'enabled' : 'disabled'} size="small" icon={ArrowUp} ariaLabel={sendLabel} loading={sending} onClick={canSend ? onSubmit : undefined}/>);
    return (<div className={"flex flex-col gap-small w-full p-2 border rounded-control ".concat(stateTransition, " ").concat(boxClasses)}>
      {above && <div>{above}</div>}
      <textarea ref={textareaRef} id={id} rows={1} className={"block w-full px-1 bg-transparent outline-none resize-none [&::-webkit-scrollbar]:hidden text-body1 leading-[22px] placeholder:text-fg-disabled ".concat(textClasses)} value={value} onChange={function (e) { return onChange(e.target.value); }} onInput={adjustHeight} onKeyDown={handleKeyDown} onCompositionStart={function () {
            composingRef.current = true;
        }} onCompositionEnd={function () {
            composingRef.current = false;
        }} placeholder={placeholder} aria-label={ariaLabel} autoFocus={autoFocus} disabled={disabled} autoComplete="off"/>
      <Cluster justify={tools ? 'between' : 'end'}>
        {tools && <Cluster gap="small">{tools}</Cluster>}
        {control}
      </Cluster>
    </div>);
}
