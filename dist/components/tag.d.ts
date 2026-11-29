import React from 'react';
import type { icons } from 'lucide-react';
import { type IconComponent } from './iconSlot';
type IconName = keyof typeof icons;
interface TagProps {
    variant: 'contained' | 'textOnly' | 'dot';
    size: 'medium' | 'small' | 'tiny';
    state?: 'enabled' | 'selected';
    color?: 'default' | 'success' | 'warning' | 'error' | 'info';
    label: React.ReactNode;
    secondLabel?: string;
    iconName?: IconName;
    /** An icon component (only that icon is bundled) or an element. Wins over `iconName`. */
    icon?: IconComponent | React.ReactElement;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    /** Only applies to a clickable tag: dims it, drops it from the tab order and ignores clicks */
    disabled?: boolean;
    /** The tag's name, when the label alone does not say it (a reaction: 'Thumbs up, 3 reactions'). On the button when clickable; a static tag with a name gets `role="img"`. */
    'aria-label'?: string;
    /**
     * A clickable tag is a toggle by default and reports `aria-pressed`: right for a filter or a reaction.
     * `false` makes it a plain button with no `aria-pressed`, for an action such as a conversation starter.
     * `state="selected"` still gives the selected look then, but it is only a look. No effect without `onClick`.
     */
    toggle?: boolean;
    /**
     * Set by a row with the selected fill (`bg-primary-dark`), such as a selected `MenuItem`. A `dot` or `textOnly`
     * tag then uses `primary-contrast` for its text, dot and border. A `contained` tag keeps its own fill.
     */
    onSelectedRow?: boolean;
}
export default function Tag({ variant, size, state, color, label, secondLabel, iconName, icon, onClick, disabled, 'aria-label': ariaLabel, toggle, onSelectedRow, }: TagProps): React.JSX.Element;
export {};
