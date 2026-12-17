import React from 'react';
/**
 * The lines of a heading. With `motion="rise"` and several lines, each line rises out of a clip when the heading scrolls into view.
 * Renders inline content to sit inside the heading. Shared by `Hero` and `SectionIntro`, not public.
 */
export declare function RiseLines({ lines, motion }: {
    lines: string | string[];
    motion: 'none' | 'rise';
}): React.JSX.Element;
