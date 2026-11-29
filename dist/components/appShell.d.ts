import React from 'react';
interface AppShellProps {
    /**
     * The app's places, a `Navigation`. A column from md up; in a Drawer below md, and only one of the two is mounted.
     * Keep a Modal's open state inside the sidebar's own components.
     */
    sidebar: React.ReactNode;
    /** The page, in `<main>` */
    children: React.ReactNode;
    /** A `SidePane`: beside main from lg up, in place of main below lg */
    pane?: React.ReactNode;
    /** Names the page in the top bar below md */
    title: string;
    /** Below md: whether the sidebar's Drawer is open */
    navOpen: boolean;
    /**
     * Called with `true` from the Menu IconButton, `false` on Close, Escape, the scrim, a choice in the menu and on widening past md.
     * A choice in a portaled menu inside the sidebar (an account menu) does not close the phone menu; close it in that item's onClick.
     */
    onNavOpenChange: (open: boolean) => void;
    /** The Menu IconButton's name, and the Drawer's. Default 'Menu'. */
    menuLabel?: string;
    /** Hides the sidebar column from md up, for a person who wants room. The phone menu still has it. */
    sidebarHidden?: boolean;
    /** The skip link's text. Default 'Skip to content'. */
    skipLabel?: string;
}
/**
 * An app's frame: a skip link, the sidebar beside main from md up, and below md a top bar whose
 * Menu IconButton opens the same sidebar in a start Drawer.
 */
export default function AppShell({ sidebar, children, pane, title, navOpen, onNavOpenChange, menuLabel, sidebarHidden, skipLabel, }: AppShellProps): React.JSX.Element;
export { AppShell };
