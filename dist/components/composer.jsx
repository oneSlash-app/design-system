'use client';
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import IconButton from './iconButton';
import { Cluster } from './layout';
import { stateTransition } from './sharedStyles';
import { fitToContent } from '../internal/autoGrow';
import { isComposing, shouldSubmit } from '../internal/composer';
import { useFileDrag } from '../internal/dropZone';
// The outline the text area's focus gives the box: Textarea's focus look, on the border around everything
var focusedOutline = 'outline outline-1 outline-offset-2 outline-fg-primary';
// The message box: a text area with its tools inside one border. Enter sends, Shift+Enter adds a line,
// and Enter that confirms an input method's text (Korean, Japanese, Chinese) does neither.
var Composer = forwardRef(function Composer(_a, ref) {
    var id = _a.id, value = _a.value, onChange = _a.onChange, onSubmit = _a.onSubmit, placeholder = _a.placeholder, ariaLabel = _a["aria-label"], _b = _a.disabled, disabled = _b === void 0 ? false : _b, _c = _a.maxRows, maxRows = _c === void 0 ? 6 : _c, _d = _a.autoFocus, autoFocus = _d === void 0 ? false : _d, above = _a.above, tools = _a.tools, actions = _a.actions, _e = _a.sendLabel, sendLabel = _e === void 0 ? 'Send' : _e, _f = _a.sending, sending = _f === void 0 ? false : _f, onStop = _a.onStop, _g = _a.stopLabel, stopLabel = _g === void 0 ? 'Stop' : _g, canSubmit = _a.canSubmit, _h = _a.submitOnEnter, submitOnEnter = _h === void 0 ? true : _h, onKeyDown = _a.onKeyDown, onFocus = _a.onFocus, onBlur = _a.onBlur, onSelect = _a.onSelect, onDropFiles = _a.onDropFiles, onPaste = _a.onPaste, spellCheck = _a.spellCheck, lang = _a.lang, onCompositionStart = _a.onCompositionStart, onCompositionEnd = _a.onCompositionEnd, textareaProps = __rest(_a, ["id", "value", "onChange", "onSubmit", "placeholder", 'aria-label', "disabled", "maxRows", "autoFocus", "above", "tools", "actions", "sendLabel", "sending", "onStop", "stopLabel", "canSubmit", "submitOnEnter", "onKeyDown", "onFocus", "onBlur", "onSelect", "onDropFiles", "onPaste", "spellCheck", "lang", "onCompositionStart", "onCompositionEnd"]) // role and aria-*
    ;
    var textareaRef = useRef(null);
    useImperativeHandle(ref, function () { return textareaRef.current; }, []);
    // Between compositionstart and compositionend
    var composingRef = useRef(false);
    var aboveRef = useRef(null);
    var _j = useState(false), focused = _j[0], setFocused = _j[1];
    var adjustHeight = useCallback(function () {
        if (textareaRef.current)
            fitToContent(textareaRef.current, maxRows);
    }, [maxRows]);
    // Also re-measure when the value changes from outside (e.g. cleared after submit)
    useEffect(function () {
        adjustHeight();
    }, [adjustHeight, value]);
    var _k = useFileDrag({
        off: !onDropFiles,
        ignore: disabled,
        onFiles: function (files) {
            if (files.length > 0)
                onDropFiles === null || onDropFiles === void 0 ? void 0 : onDropFiles(files);
        },
    }), dragging = _k.dragging, dropProps = _k.dropProps;
    var dropping = dragging && !disabled && onDropFiles !== undefined;
    var hasSomething = canSubmit !== null && canSubmit !== void 0 ? canSubmit : value.trim() !== '';
    var canSend = hasSomething && !disabled && !sending;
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
        if (composing)
            return; // The input method's Enter
        var submitKey = e.metaKey || e.ctrlKey || (submitOnEnter && !e.shiftKey);
        if (!submitKey)
            return; // A new line
        e.preventDefault(); // A send key never adds a line, even when there is nothing to send
        var submit = shouldSubmit({
            key: e.key,
            shiftKey: e.shiftKey,
            metaKey: e.metaKey,
            ctrlKey: e.ctrlKey,
            isComposing: composing,
            canSubmit: hasSomething,
            disabled: disabled,
            sending: sending,
            submitOnEnter: submitOnEnter,
        });
        if (submit)
            onSubmit();
    };
    // Keep focus in the field: the send control disables once the message is taken
    var handleSend = function () {
        var _a;
        onSubmit();
        (_a = textareaRef.current) === null || _a === void 0 ? void 0 : _a.focus();
    };
    // A press on the box's padding or the empty part of a row goes to the text area. In `above`, only a
    // suggestion row does that (focus stays in the field, the click still lands); text there stays selectable.
    var handleMouseDown = function (e) {
        var _a, _b;
        var target = e.target;
        if (disabled || target.closest('button, a, input, textarea'))
            return;
        if (((_a = aboveRef.current) === null || _a === void 0 ? void 0 : _a.contains(target)) && !target.closest('[role="option"],[role="menuitem"]'))
            return;
        e.preventDefault();
        (_b = textareaRef.current) === null || _b === void 0 ? void 0 : _b.focus();
    };
    // While files are dragged over the box, DropZone's drag look: a dashed border in the primary text color
    var edgeClasses = dropping ? 'border-dashed border-fg-primary motion-safe:scale-[1.01]' : 'border-fg-disabled hover:border-fg-secondary';
    var boxClasses = disabled
        ? 'bg-transparent border-fg-disabled'
        : "bg-background-default ".concat(edgeClasses, " cursor-text").concat(focused ? " ".concat(focusedOutline) : '');
    var textClasses = disabled ? 'text-fg-disabled cursor-not-allowed' : 'text-fg-primary';
    // IconButton names a loading button 'Loading'; aria-labelledby wins over that name
    var sendLabelId = "".concat(id, "-send-label");
    var control = actions !== null && actions !== void 0 ? actions : (onStop ? (<IconButton color="primary" state="enabled" size="small" icon={Square} ariaLabel={stopLabel} onClick={onStop}/>) : (<>
        {sending && (<span id={sendLabelId} hidden>
            {sendLabel}
          </span>)}
        <IconButton color="primary" state={canSend || sending ? 'enabled' : 'disabled'} size="small" icon={ArrowUp} ariaLabel={sendLabel} aria-labelledby={sending ? sendLabelId : undefined} loading={sending} onClick={canSend ? handleSend : undefined}/>
      </>));
    return (<div className={"flex flex-col gap-small w-full p-2 border rounded-control ".concat(stateTransition, " ").concat(boxClasses)} onMouseDown={handleMouseDown} {...(onDropFiles && dropProps)}>
      {above && <div ref={aboveRef}>{above}</div>}
      <textarea {...textareaProps} ref={textareaRef} id={id} rows={1} className={"block w-full px-1 bg-transparent outline-none resize-none [&::-webkit-scrollbar]:hidden text-body1 leading-[1.375rem] placeholder:text-fg-disabled ".concat(textClasses)} value={value} onChange={function (e) { return onChange(e.target.value); }} onInput={adjustHeight} onKeyDown={handleKeyDown} onFocus={function (e) {
            setFocused(true);
            onFocus === null || onFocus === void 0 ? void 0 : onFocus(e);
        }} onBlur={function (e) {
            setFocused(false);
            onBlur === null || onBlur === void 0 ? void 0 : onBlur(e);
        }} onSelect={onSelect} onPaste={onPaste} spellCheck={spellCheck} lang={lang} onCompositionStart={function (e) {
            composingRef.current = true;
            onCompositionStart === null || onCompositionStart === void 0 ? void 0 : onCompositionStart(e);
        }} onCompositionEnd={function (e) {
            composingRef.current = false;
            onCompositionEnd === null || onCompositionEnd === void 0 ? void 0 : onCompositionEnd(e);
        }} placeholder={placeholder} aria-label={ariaLabel} autoFocus={autoFocus} disabled={disabled} autoComplete="off"/>
      <Cluster justify={tools ? 'between' : 'end'}>
        {tools && <Cluster gap="small">{tools}</Cluster>}
        {control}
      </Cluster>
    </div>);
});
export default Composer;
