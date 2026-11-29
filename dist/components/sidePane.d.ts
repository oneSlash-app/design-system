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
