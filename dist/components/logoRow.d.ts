import React from 'react';
export interface LogoRowItem {
    /** The mark. It is decorative: the name is the text. */
    logo: React.ReactNode;
    name: string;
    /** Makes the item a link named by its name. A full web address (`http` or `https`) opens in a new tab. Any other address, `mailto:` and `tel:` included, opens in the same tab through Next's `Link`. */
    href?: string;
}
export interface LogoRowProps {
    items: LogoRowItem[];
    /**
     * `wrap` sets each logo beside its name in rows that wrap, with no boxes.
     * `boxed` puts each in a square box on the panel color, the logo over the name.
     * `ruled` sets them in one row with hairlines between, three across on a phone. Default `wrap`.
     */
    layout?: 'wrap' | 'boxed' | 'ruled';
    className?: string;
}
export default function LogoRow({ items, layout, className }: LogoRowProps): React.JSX.Element;
export { LogoRow };
