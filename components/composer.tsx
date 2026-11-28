'use client';
import React, { useCallback, useEffect, useRef } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import IconButton from './iconButton';
import { Cluster } from './layout';
import { stateTransition } from './sharedStyles';
import { fitToContent } from '../internal/autoGrow';
import { isComposing, shouldSubmit } from '../internal/composer';

interface ComposerProps {
  /** On the text area */
  id: string;
  value: string;
  onChange: (value: string) => void;
  /**
   * Called by Enter and by the send control when the trimmed value is not empty and the Composer
   * is not `disabled` or `sending`. The Composer does not clear the value: the caller owns `value`
   * and sets it to `''` once the message is taken.
   */
  onSubmit: () => void;
  placeholder?: string;
  /** The text area's name. Required: the field has no visible label, and `placeholder` is not one. */
  'aria-label': string;
  /** The text area and the send control are disabled; `above` still shows. Disable your own `tools`. */
  disabled?: boolean;
  /** The text area grows from one line to this many, then scrolls */
  maxRows?: number;
  autoFocus?: boolean;
  /** Inside the border, over the text: attachment chips, a notice, a suggestion list */
  above?: React.ReactNode;
  /** Bottom left, inside the border: `IconButton`s such as attach or mention the agent */
  tools?: React.ReactNode;
  sendLabel?: string;
  /** The send control shows that it is loading, and Enter does not send */
  sending?: boolean;
  /** When set, the send control becomes a stop control that calls this. It stays pressable
   * whatever the text and while `disabled`, so a run can always be stopped. */
  onStop?: () => void;
  stopLabel?: string;
  /**
   * Called first, for every key. Call `preventDefault()` to keep the key from the Composer:
   * a suggestion list does this for the arrows, Enter and Escape.
   */
  onKeyDown?: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

// The message box: a text area with its tools inside one border. Enter sends, Shift+Enter adds a line,
// and Enter that confirms an input method's text (Korean, Japanese, Chinese) does neither.
export default function Composer({
  id,
  value,
  onChange,
  onSubmit,
  placeholder,
  'aria-label': ariaLabel,
  disabled = false,
  maxRows = 6,
  autoFocus = false,
  above,
  tools,
  sendLabel = 'Send',
  sending = false,
  onStop,
  stopLabel = 'Stop',
  onKeyDown,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // Between compositionstart and compositionend
  const composingRef = useRef(false);

  const adjustHeight = useCallback(() => {
    if (textareaRef.current) fitToContent(textareaRef.current, maxRows);
  }, [maxRows]);

  // Also re-measure when the value changes from outside (e.g. cleared after submit)
  useEffect(() => {
    adjustHeight();
  }, [adjustHeight, value]);

  const canSend = value.trim() !== '' && !disabled && !sending;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (onKeyDown) onKeyDown(e);
    if (e.defaultPrevented || e.key !== 'Enter') return;
    const composing = isComposing({
      composing: composingRef.current,
      nativeIsComposing: e.nativeEvent.isComposing,
      keyCode: e.keyCode,
    });
    if (e.shiftKey || composing) return; // A new line, or the input method's Enter
    e.preventDefault(); // Enter never adds a line, even when there is nothing to send
    if (shouldSubmit({ key: e.key, shiftKey: e.shiftKey, isComposing: composing, value, disabled, sending })) onSubmit();
  };

  const boxClasses = disabled
    ? 'bg-transparent border-fg-disabled'
    : `bg-background-default border-fg-disabled
      hover:border-fg-secondary
      focus-within:outline focus-within:outline-1 focus-within:outline-offset-2 focus-within:outline-fg-primary`;

  const textClasses = disabled ? 'text-fg-disabled cursor-not-allowed' : 'text-fg-primary';

  const control = onStop ? (
    <IconButton color="primary" state="enabled" size="small" icon={Square} ariaLabel={stopLabel} onClick={onStop} />
  ) : (
    <IconButton
      color="primary"
      state={canSend || sending ? 'enabled' : 'disabled'}
      size="small"
      icon={ArrowUp}
      ariaLabel={sendLabel}
      loading={sending}
      onClick={canSend ? onSubmit : undefined}
    />
  );

  return (
    <div className={`flex flex-col gap-small w-full p-2 border rounded-control ${stateTransition} ${boxClasses}`}>
      {above && <div>{above}</div>}
      <textarea
        ref={textareaRef}
        id={id}
        rows={1}
        className={`block w-full px-1 bg-transparent outline-none resize-none [&::-webkit-scrollbar]:hidden text-body1 leading-[22px] placeholder:text-fg-disabled ${textClasses}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onInput={adjustHeight}
        onKeyDown={handleKeyDown}
        onCompositionStart={() => {
          composingRef.current = true;
        }}
        onCompositionEnd={() => {
          composingRef.current = false;
        }}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoFocus={autoFocus}
        disabled={disabled}
        autoComplete="off"
      />
      <Cluster justify={tools ? 'between' : 'end'}>
        {tools && <Cluster gap="small">{tools}</Cluster>}
        {control}
      </Cluster>
    </div>
  );
}
