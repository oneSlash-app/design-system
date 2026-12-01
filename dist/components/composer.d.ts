import React from 'react';
/** `role` and every `aria-*` prop are passed to the `<textarea>`, as is the ref */
interface ComposerProps extends React.AriaAttributes {
    /** On the text area */
    id: string;
    value: string;
    onChange: (value: string) => void;
    /**
     * Called by Enter (see `submitOnEnter`) and by the send control when there is something to send
     * (`canSubmit`) and the Composer is not `disabled` or `sending`. Enter with nothing to send does
     * nothing. The Composer never clears `value` itself: the caller owns it and sets it to `''` once
     * the message is taken.
     */
    onSubmit: () => void;
    placeholder?: string;
    /** The text area's name. Required: the field has no visible label, and `placeholder` is not one. */
    'aria-label': string;
    /** On the text area: `combobox` while a mention or command list is attached to it */
    role?: React.AriaRole;
    /** The text area and the send control are disabled; `above` still shows. Disable your own `tools` and `actions`. */
    disabled?: boolean;
    /** The text area grows from one line to this many, then scrolls */
    maxRows?: number;
    autoFocus?: boolean;
    /** Inside the border, over the text: attachment chips, a notice, a suggestion list */
    above?: React.ReactNode;
    /** Bottom left, inside the border: `IconButton`s such as attach or mention the agent */
    tools?: React.ReactNode;
    /** Bottom right, in place of the send or stop control: 'Cancel' and 'Save' when editing a message.
     * Enter still calls `onSubmit` under the same rule. */
    actions?: React.ReactNode;
    /** The send control's name, kept while it shows `sending` */
    sendLabel?: string;
    /** The send control shows that it is loading, and Enter does not send */
    sending?: boolean;
    /**
     * When set, the send control becomes a stop control that calls this. Stop stays pressable whatever
     * the text and `canSubmit`, and while `disabled`, so a run can always be stopped. With both `onStop`
     * and `sending`, the stop control shows and Enter is blocked. With `onStop` and without `sending`, Enter
     * still calls `onSubmit`: a message to the people in the thread while an agent runs.
     */
    onStop?: () => void;
    stopLabel?: string;
    /** Whether there is something to send. Defaults to: the trimmed value is not empty. Set it when an
     * attachment alone can be sent. It drives Enter and the send control, never Stop. */
    canSubmit?: boolean;
    /**
     * `true` (default): Enter sends and Shift+Enter adds a line. `false`: Enter adds a line and only the
     * send control sends. Cmd+Enter and Ctrl+Enter send in both. Option/Alt+Enter counts as Enter. Set `false` on touch devices, where
     * Return should add a line; an Android soft keyboard may also report Enter as keyCode 229, which
     * counts as composing and so never sends.
     */
    submitOnEnter?: boolean;
    /**
     * Called first, for every key. Call `preventDefault()` to take a key from the Composer: a suggestion
     * list does this for the arrows, Enter and Escape. For Escape also call `stopPropagation()`, so a
     * Modal around the Composer does not close (Select does the same).
     */
    onKeyDown?: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
    /** On the text area, after the Composer's own focus tracking (the box's outline) */
    onFocus?: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
    /** On the text area, after the Composer's own focus tracking. A suggestion list closes here. */
    onBlur?: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
    /**
     * React's `onSelect` on the text area: called while it has focus each time its caret or selection
     * has moved, by typing, an arrow key, Home or End, a click or a drag. A key that leaves the caret
     * where it was does not call it, and setting `value` does not call it by itself. Read
     * `event.currentTarget.selectionStart` there: a suggestion list closes when the caret leaves the
     * word it completes.
     */
    onSelect?: (event: React.SyntheticEvent<HTMLTextAreaElement>) => void;
    /**
     * Default undefined: the box takes no drop. When set, files can be dropped anywhere on the box. Only a drag
     * of files is handled, so dragging text into the field works as before. During such a drag the border is
     * dashed in the primary text color. Every dropped file is passed on: the caller checks type and size and
     * words any errors. While `disabled`, a file drop is taken from the page and ignored, with no highlight.
     * Accessibility: dropping is only an extra way in. Keep an attach control in `tools` for keyboard, touch and
     * screen reader users. The Composer announces nothing: the caller says which files were added or refused.
     */
    onDropFiles?: (files: File[]) => void;
    /**
     * Default undefined. React's `onPaste` on the text area. Call `preventDefault()` to take a paste, for
     * instance to attach pasted files or a long text. The Composer adds no paste handling of its own, so
     * without that call the paste stays native. When you take a paste, say what was added.
     */
    onPaste?: React.ClipboardEventHandler<HTMLTextAreaElement>;
    /** Default undefined, so the browser decides. The text area's `spellcheck`. */
    spellCheck?: boolean;
    /**
     * Default undefined, so the field has the page's language. The text area's `lang`: it tells assistive
     * technology which language the field is in, and the browser may use it to check spelling.
     */
    lang?: string;
    /**
     * Default undefined. On the text area, after the Composer's own composition tracking (an input method,
     * such as Korean, Japanese or Chinese, has started to compose text)
     */
    onCompositionStart?: (event: React.CompositionEvent<HTMLTextAreaElement>) => void;
    /** Default undefined. On the text area, after the Composer's own composition tracking */
    onCompositionEnd?: (event: React.CompositionEvent<HTMLTextAreaElement>) => void;
}
declare const Composer: React.ForwardRefExoticComponent<ComposerProps & React.RefAttributes<HTMLTextAreaElement>>;
export default Composer;
