import React from 'react';
interface ParagraphProps {
    children: React.ReactNode;
    /** The text color. Default 'primary'. 'inherit' sets no color class, so the parent's color applies, as inside a quote. The parent's color must then be readable on its background. */
    tone?: 'primary' | 'secondary' | 'inherit';
    size?: 'body1' | 'body2' | 'caption';
    /** How wide a line may run, so a paragraph stays readable. `none` leaves it to the parent. */
    measure?: 'narrow' | 'lede' | 'body' | 'wide' | 'none';
    /** Set in the mono face, for labels, numbers and dates. */
    mono?: boolean;
    className?: string;
    /** On the `<p>`, so a field can point at this line with `aria-describedby` */
    id?: string;
    /**
     * Makes the line a polite live region, for progress text that changes. Default none. A screen reader announces a
     * live region most reliably when it is on the page before its text changes, so draw the line first and then
     * change its text.
     */
    role?: 'status';
}
declare const Paragraph: React.ForwardRefExoticComponent<ParagraphProps & React.RefAttributes<HTMLParagraphElement>>;
export default Paragraph;
