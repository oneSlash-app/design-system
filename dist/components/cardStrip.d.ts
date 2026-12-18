import React from 'react';
export interface CardStripProps {
    /** Names the strip for a screen reader, such as 'What Acme can do' */
    label: string;
    /** The `Card`s, in reading order */
    children: React.ReactNode;
    /** The Button's words while the strip moves. Default 'Pause'. */
    pauseLabel?: string;
    /** The Button's words while the strip is paused. Default 'Play'. */
    playLabel?: string;
    className?: string;
}
/**
 * A row of cards that moves slowly sideways and starts over, for a site's list of what a product does.
 * For cards, not quotes: a quote needs time to read, and a moving one is hard to read.
 * A 'Pause' Button comes first. Hover and focus inside the row hold it too.
 * The server sends a still row that scrolls sideways, and it stays still for a reader who asks for reduced motion.
 * Once the browser says motion is fine, the Button shows and the row moves, with copies of the cards after it
 * that a screen reader and Tab skip. The copies repeat the children as they are, so give the children no `id`.
 */
export default function CardStrip({ label, children, pauseLabel, playLabel, className }: CardStripProps): React.JSX.Element;
export { CardStrip };
