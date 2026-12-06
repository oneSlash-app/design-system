import React from 'react';
import { type IconSource } from './iconSlot';
/** `aria-*`, `data-*`, `id` and `title` are forwarded to the rendered `<button>` (or `<a>` when `href` is set) */
interface ButtonProps extends React.AriaAttributes {
    id?: string;
    title?: string;
    [dataAttr: `data-${string}`]: string | number | boolean | undefined;
    size: 'tiny' | 'small' | 'medium' | 'large';
    type: 'primary' | 'secondary' | 'tertiary' | 'textOnly';
    color?: 'default' | 'danger';
    state: 'enabled' | 'hovered' | 'focused' | 'disabled' | 'selected';
    label: string;
    secondLabel?: string;
    /** A Lucide icon name, an icon component (only that icon is bundled) or an element (`<Plus />`, the form a Server Component can pass) */
    decoIcon?: IconSource;
    /** A Lucide icon name, an icon component (only that icon is bundled) or an element (`<Plus />`, the form a Server Component can pass) */
    actionIcon?: IconSource;
    onClickButton?: any;
    onClickActionIcon?: () => void;
    className?: string;
    /** Fills the width of its container, as a `<button>` and as a link. Without it a link Button is as wide as its label. */
    fullWidth?: boolean;
    /** Shows a spinner in the icon slot and keeps the label. The button stays focusable (`aria-disabled`) and ignores presses, so a form cannot submit twice. */
    loading?: boolean;
    /**
     * With `state="disabled"`: the button keeps its place in the Tab order and keeps focus, so a person who just
     * pressed it does not lose their place, and a screen reader still finds it and hears it is dimmed. It gets
     * `aria-disabled` in place of `disabled` and ignores presses, as `loading` does. Default false. Say why it is
     * disabled in text the person can see.
     */
    focusableWhenDisabled?: boolean;
    /** Renders a link that looks like the button. A path goes through `next/link`; an `http(s)://` URL is a plain `<a>`. */
    href?: string;
    /** With `href`: open the link in a new tab */
    openInNewTab?: boolean;
    /** With `href` to a path: replace the current history entry instead of adding one */
    replace?: boolean;
    /** The `<button>`'s own `type`. Use `submit` for a form's submit button. Defaults to `button`. */
    htmlType?: 'button' | 'submit' | 'reset';
}
/** The ref reaches the `<button>`, or the `<a>` when `href` is set, so a page can move focus to it */
declare const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<HTMLButtonElement | HTMLAnchorElement>>;
export default Button;
