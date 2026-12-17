import React from 'react';
export interface SiteSectionProps {
    /** `open` is the page itself. `panel` is a rounded panel 8px from the window edge. `rails` draws a hairline down each side and across the top, and stacked sections share one rail. */
    frame?: 'open' | 'panel' | 'rails';
    /** `inverse` turns the section dark on a light page: it puts the theme's `.dark` class on the section. */
    tone?: 'page' | 'inverse';
    /** A slow glow behind the content, in the theme accent. `soft` drifts. `rings` are three dashed circles that turn. Both stop for a reader who asks for reduced motion. */
    glow?: 'none' | 'soft' | 'rings';
    /** Children marked `data-reveal` fade in one after another when the section scrolls into view. Nothing is hidden without a script or with reduced motion. */
    reveal?: boolean;
    id?: string;
    'aria-labelledby'?: string;
    children: React.ReactNode;
}
export default function SiteSection({ frame, tone, glow, reveal: revealOn, id, 'aria-labelledby': labelledBy, children, }: SiteSectionProps): React.JSX.Element;
export { SiteSection };
