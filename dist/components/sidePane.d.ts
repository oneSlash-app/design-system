import React from 'react';
interface SidePaneProps {
    /** Names the pane and shows in its title bar */
    title: string;
    /** Close and Escape call it; the page then removes the pane */
    onClose: () => void;
    children: React.ReactNode;
    /** Buttons in the title bar, before Close */
    actions?: React.ReactNode;
    /** The width in px from lg up. Default 24rem. */
    width?: number;
    /** Makes the start edge a handle that resizes the pane, by pointer or by arrow keys */
    onWidthChange?: (width: number) => void;
    /** The smallest width in px. Default 320. */
    minWidth?: number;
    /** The largest width in px. Default 60% of the window. */
    maxWidth?: number;
    /** The Close button's name. Default 'Close <title>'. */
    closeLabel?: string;
    /**
     * A Button before the title that goes one step up inside the pane, such as 'Back to Plan'. It is TitleBar's
     * `back`: below md it takes its own line. It is not a phone close button, since Close is always there.
     * Default none. The pane is still named by its title, and focus on open still goes to the title.
     * Pressing it usually removes it, so call `focus()` on the pane's ref after the step changes.
     */
    back?: React.ReactNode;
    /**
     * One line under the title: a status Tag, an AvatarStack, short facts. It is TitleBar's `meta`: it wraps
     * and is not part of the heading, so the pane is still named by the title alone. Default none.
     * Pass it, or leave it out, for as long as the title is on screen: adding or removing it while the pane
     * is open replaces the heading, and focus on the title is lost.
     */
    meta?: React.ReactNode;
    /**
     * The body's inner space. 'none' removes it, for content that draws its own edges, such as code or a
     * full-width list. The body still scrolls, and the title bar does not change. Default 'default'.
     * It changes no roles or names. With 'none', give focusable rows room for their focus ring.
     */
    padding?: 'default' | 'none';
}
/** What a ref on SidePane gets: `focus()` moves focus to the pane's title, to bring an open pane forward */
export interface SidePaneHandle {
    focus(): void;
}
/**
 * A pane beside the page, not over it: no scrim, the page stays usable. Focus moves to its title on
 * open and back to the opener on close. Escape closes it while focus is inside and no overlay is on top.
 * Escape anywhere inside the pane closes it, including an Escape that hides a tooltip or clears a field.
 */
declare const SidePane: React.ForwardRefExoticComponent<SidePaneProps & React.RefAttributes<SidePaneHandle>>;
export default SidePane;
export { SidePane };
