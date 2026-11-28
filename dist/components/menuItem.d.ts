import React from 'react';
interface MenuItemProps {
    href?: string;
    iconName?: string;
    icon?: React.ReactNode;
    userHandle?: string;
    userImgUrl?: string;
    label: string;
    secondLabel?: string;
    isSelected?: boolean;
    onClick?: any;
    className?: string;
    size?: 'tiny' | 'small' | 'medium';
    tag?: {
        label: React.ReactNode;
        iconName?: string;
        color?: 'default' | 'success' | 'warning' | 'error' | 'info';
        variant?: 'contained' | 'textOnly' | 'dot';
    };
    iconRight?: string;
    rightAction?: React.ReactNode;
    /** ARIA role; Select passes 'option'. Defaults to 'menuitem'. */
    role?: string;
    id?: string;
    /** Keyboard highlight used by Select's listbox */
    isActive?: boolean;
    /** Select keeps focus on its trigger and passes -1 */
    tabIndex?: number;
    /** `danger` gives the label and the left icon the error text color, for Delete and the like. `isSelected` wins over it. */
    color?: 'default' | 'danger';
}
export default function MenuItem({ href, iconName, icon, userHandle, userImgUrl, label, secondLabel, isSelected, onClick, className, size, tag, iconRight, rightAction, role, id, isActive, tabIndex, color, }: MenuItemProps): React.JSX.Element;
export {};
