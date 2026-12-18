import React from 'react';
import type { icons } from 'lucide-react';
type IconName = keyof typeof icons;
export interface MediaRowItem {
    icon: IconName;
    title: React.ReactNode;
    body?: React.ReactNode;
}
export interface MediaRowProps {
    title: React.ReactNode;
    body?: React.ReactNode;
    /** Icon rows under the words: an icon, a title and a line each. */
    items?: MediaRowItem[];
    /** One line with a check, for what the row comes to. */
    proof?: React.ReactNode;
    /** A picture, a video or a panel of real UI. */
    media: React.ReactNode;
    /** Which side the media sits on from `lg`. On a phone the words come first and the media under them. Default `end`. */
    side?: 'start' | 'end';
    /** The title's element. The icon rows' titles take the level under it. Default 3. */
    headingLevel?: 2 | 3;
    className?: string;
}
export default function MediaRow({ title, body, items, proof, media, side, headingLevel, className }: MediaRowProps): React.JSX.Element;
export interface MediaRowsProps {
    /**
     * Every second `MediaRow` puts its media on the other side, so the rows zigzag. A row's own `side` wins. Only `MediaRow`
     * children count and change; any other child is left as it is.
     */
    alternate?: boolean;
    children: React.ReactNode;
    className?: string;
}
export declare function MediaRows({ alternate, children, className }: MediaRowsProps): React.JSX.Element;
export { MediaRow };
