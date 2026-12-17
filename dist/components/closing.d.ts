import React from 'react';
export interface ClosingProps {
    /** `band` is a Surface with the words and actions at the start. `centered` draws no Surface: everything is centered, for use inside a SiteSection. Default `band`. */
    layout?: 'band' | 'centered';
    title: string;
    lede?: string;
    /** The buttons or links, the same as in the header and the hero. */
    actions: React.ReactNode;
    /** A small line under the actions, such as "No card needed." */
    note?: string;
    /** A logo or picture, drawn first, above the title. It is drawn as given: Closing adds no alt text and no `aria-hidden`. A decorative picture passes `alt=""`. */
    mark?: React.ReactNode;
    /** The heading element. Default 2. The size does not change with the level. */
    headingLevel?: 2 | 3;
}
export default function Closing({ layout, title, lede, actions, note, mark, headingLevel }: ClosingProps): React.JSX.Element;
export { Closing };
