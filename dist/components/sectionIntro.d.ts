import React from 'react';
export declare function headingId(text: string): string | undefined;
interface SectionIntroProps {
    /** The section's name. It is the heading, so a contents list shows it. */
    name: string;
    /** The point the section makes, set large under the name. An array is the author's lines: each starts on a new line. */
    statement?: string | string[];
    /** A second line in the statement, in the quiet text color. */
    quiet?: string;
    /** What carries on from the statement, usually paragraphs. */
    children?: React.ReactNode;
    id?: string;
    /** `stacked` puts the name over the statement. `beside` puts the name in the first 3 of 12 columns from md, sticking under the header as the page scrolls, and the statement in the other 9; on a phone it stacks. `centered` centers everything. Default `stacked`. */
    layout?: 'stacked' | 'beside' | 'centered';
    /** `pill` sets the name in a small outlined label. It is still the heading. Default `plain`. */
    nameStyle?: 'plain' | 'pill';
    /** `rise` lifts each line of an array statement in once, when it comes into view. Off for a reader who asks for reduced motion. Default `none`. */
    titleMotion?: 'none' | 'rise';
}
export default function SectionIntro({ name, statement, quiet, children, id, layout, nameStyle, titleMotion, }: SectionIntroProps): React.JSX.Element;
export {};
