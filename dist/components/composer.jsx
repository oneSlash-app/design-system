'use client';
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import IconButton from './iconButton';
import { Cluster } from './layout';
import { stateTransition } from './sharedStyles';
import { fitToContent } from '../internal/autoGrow';
import { isComposing, shouldSubmit } from '../internal/composer';
import { useFileDrag } from '../internal/dropZone';
// The outline the text area's focus gives the box: Textarea's focus look, on the border around everything
const focusedOutline = 'outline outline-1 outline-offset-2 outline-fg-primary';
// The message box: a text area with its tools inside one border. Enter sends, Shift+Enter adds a line,
// and Enter that confirms an input method's text (Korean, Japanese, Chinese) does neither.
const Composer = forwardRef(function Composer({ id, value, onChange, onSubmit, placeholder, 'aria-label': ariaLabel, disabled = false, maxRows = 6, autoFocus = false, above, tools, actions, sendLabel = 'Send', sending = false, onStop, stopLabel = 'Stop', canSubmit, submitOnEnter = true, onKeyDown, onFocus, onBlur, onSelect, onDropFiles, onPaste, spellCheck, lang, onCompositionStart, onCompositionEnd, ...textareaProps // role and aria-*
 }, ref) {
    const textareaRef = useRef(null);
    useImperativeHandle(ref, () => textareaRef.current, []);
    // Between compositionstart and compositionend
    const composingRef = useRef(false);
    const aboveRef = useRef(null);
    const [focused, setFocused] = useState(false);
    const adjustHeight = useCallback(() => {
        if (textareaRef.current)
            fitToContent(textareaRef.current, maxRows);
    }, [maxRows]);
    // Also re-measure when the value changes from outside (e.g. cleared after submit)
    useEffect(() => {
        adjustHeight();
    }, [adjustHeight, value]);
    const { dragging, dropProps } = useFileDrag({
        off: !onDropFiles,
        ignore: disabled,
        onFiles: (files) => {
            if (files.length > 0)
                onDropFiles?.(files);
        },
    });
    const dropping = dragging && !disabled && onDropFiles !== undefined;
    const hasSomething = canSubmit ?? value.trim() !== '';
    const canSend = hasSomething && !disabled && !sending;
    const handleKeyDown = (e) => {
        if (onKeyDown)
            onKeyDown(e);
        if (e.defaultPrevented || e.key !== 'Enter')
            return;
        const composing = isComposing({
            composing: composingRef.current,
            nativeIsComposing: e.nativeEvent.isComposing,
            keyCode: e.keyCode,
        });
        if (composing)
            return; // The input method's Enter
        const submitKey = e.metaKey || e.ctrlKey || (submitOnEnter && !e.shiftKey);
        if (!submitKey)
            return; // A new line
        e.preventDefault(); // A send key never adds a line, even when there is nothing to send
        const submit = shouldSubmit({
            key: e.key,
            shiftKey: e.shiftKey,
            metaKey: e.metaKey,
            ctrlKey: e.ctrlKey,
            isComposing: composing,
            canSubmit: hasSomething,
            disabled,
            sending,
            submitOnEnter,
        });
        if (submit)
            onSubmit();
    };
    // Keep focus in the field: the send control disables once the message is taken
    const handleSend = () => {
        onSubmit();
        textareaRef.current?.focus();
    };
    // A press on the box's padding or the empty part of a row goes to the text area. In `above`, only a
    // suggestion row does that (focus stays in the field, the click still lands); text there stays selectable.
    const handleMouseDown = (e) => {
        const target = e.target;
        if (disabled || target.closest('button, a, input, textarea'))
            return;
        if (aboveRef.current?.contains(target) && !target.closest('[role="option"],[role="menuitem"]'))
            return;
        e.preventDefault();
        textareaRef.current?.focus();
    };
    // While files are dragged over the box, DropZone's drag look: a dashed border in the primary text color
    const edgeClasses = dropping ? 'border-dashed border-fg-primary motion-safe:scale-[1.01]' : 'border-fg-disabled hover:border-fg-secondary';
    const boxClasses = disabled
        ? 'bg-transparent border-fg-disabled'
        : `bg-background-default ${edgeClasses} cursor-text${focused ? ` ${focusedOutline}` : ''}`;
    const textClasses = disabled ? 'text-fg-disabled cursor-not-allowed' : 'text-fg-primary';
    // IconButton names a loading button 'Loading'; aria-labelledby wins over that name
    const sendLabelId = `${id}-send-label`;
    const control = actions ??
        (onStop ? (<IconButton color="primary" state="enabled" size="small" icon={Square} ariaLabel={stopLabel} onClick={onStop}/>) : (<>
        {sending && (<span id={sendLabelId} hidden>
            {sendLabel}
          </span>)}
        <IconButton color="primary" state={canSend || sending ? 'enabled' : 'disabled'} size="small" icon={ArrowUp} ariaLabel={sendLabel} aria-labelledby={sending ? sendLabelId : undefined} loading={sending} onClick={canSend ? handleSend : undefined}/>
      </>));
    return (<div className={`flex flex-col gap-small w-full p-2 border rounded-control ${stateTransition} ${boxClasses}`} onMouseDown={handleMouseDown} {...(onDropFiles && dropProps)}>
      {above && <div ref={aboveRef}>{above}</div>}
      <textarea {...textareaProps} ref={textareaRef} id={id} rows={1} className={`block w-full px-1 bg-transparent outline-none resize-none [&::-webkit-scrollbar]:hidden text-body1 leading-[1.375rem] placeholder:text-fg-disabled ${textClasses}`} value={value} onChange={(e) => onChange(e.target.value)} onInput={adjustHeight} onKeyDown={handleKeyDown} onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
        }} onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
        }} onSelect={onSelect} onPaste={onPaste} spellCheck={spellCheck} lang={lang} onCompositionStart={(e) => {
            composingRef.current = true;
            onCompositionStart?.(e);
        }} onCompositionEnd={(e) => {
            composingRef.current = false;
            onCompositionEnd?.(e);
        }} placeholder={placeholder} aria-label={ariaLabel} autoFocus={autoFocus} disabled={disabled} autoComplete="off"/>
      <Cluster justify={tools ? 'between' : 'end'}>
        {tools && <Cluster gap="small">{tools}</Cluster>}
        {control}
      </Cluster>
    </div>);
});
export default Composer;
