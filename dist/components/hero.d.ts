import React from 'react';
export interface HeroProps {
    /** `centered` centers the words and actions. `left` sets them at the start, as `PageHeader`. `split` puts the words and the `media` in two columns from md; on a phone the words come first. Default `centered`. */
    layout?: 'centered' | 'left' | 'split';
    /** Always an h1, so a page has one. An array is the author's lines: each starts on a new line. */
    title: string | string[];
    /** `page` is the size of `PageHeader`. `display` is larger from md, for a short title. Default `page`. */
    titleSize?: 'page' | 'display';
    /** `rise` lifts each line of an array title in once, when it comes into view. It needs an array. Off for a reader who asks for reduced motion. Default `none`. */
    titleMotion?: 'none' | 'rise';
    /** One short news line above the title. A link when it has an `href`. */
    pill?: {
        label: string;
        href?: string;
    };
    /** A large logo or app icon, above everything else. It is drawn as given: a decorative picture passes `alt=""`. */
    mark?: React.ReactNode;
    lede?: React.ReactNode;
    /** The buttons or store badges. They wrap on a phone. */
    actions?: React.ReactNode;
    /** A small line under the actions that removes a doubt, such as "No card needed." */
    note?: string;
    /** A picture of the product, or a grid of tiles. */
    media?: React.ReactNode;
    /** `below` puts the media under the words. `beside` puts it in the second column, and only works with `split`. Default `below`, or `beside` for `split`. */
    mediaPlacement?: 'below' | 'beside';
    /** `window` makes the hero at least as tall as the window, less the header, with the words in the middle. It grows with a long title. Put it in a `SiteSection` with `spacing="none"`, so the section adds no space above and below. Default `content`. */
    height?: 'content' | 'window';
    /** A row at the bottom of a `window` hero, such as a fact and a link down the page. Ignored with `content`. */
    foot?: React.ReactNode;
    id?: string;
}
export default function Hero({ layout, title, titleSize, titleMotion, pill, mark, lede, actions, note, media, mediaPlacement, height, foot, id, }: HeroProps): React.JSX.Element;
export { Hero };
