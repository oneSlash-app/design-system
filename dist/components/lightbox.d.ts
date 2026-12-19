import React from 'react';
export interface LightboxImage {
    kind?: 'image';
    src: string;
    /** Required: it names the thumbnail, titles the viewer when there is no caption, and stands in for an image that fails. */
    alt: string;
    /** Shown under the image, and as the viewer's title. */
    caption?: string;
}
/** A video played with the browser's own controls. It never starts by itself and its captions are on by default. */
export type LightboxVideo = {
    kind: 'video';
    src: string;
    /** Shown before it plays, and as its thumbnail. */
    poster: string;
    /** Required: it names the video and its thumbnail, titles the viewer when there is no caption, and stands in for a video that fails. */
    alt: string;
    /** Shown under the video, and as the viewer's title. */
    caption?: string;
    /** Required: a WebVTT file, shown by default. */
    captions: {
        src: string;
        srclang: string;
        label: string;
    };
};
export type LightboxItem = LightboxImage | LightboxVideo;
interface LightboxProps {
    /** Images and videos, in order. */
    images: LightboxItem[];
    /** The item shown, counted from 0. */
    index: number;
    onIndexChange: (index: number) => void;
    isOpen: boolean;
    onClose: () => void;
    /** Names the dialog. Defaults to 'Image viewer'. The visible title is the item's caption or alt text. */
    'aria-label'?: string;
}
/**
 * Images and videos in a full-size Modal: the item fits the viewport, its caption under it, and '2 of 5' after the
 * title. 'Previous image' and 'Next image' ('Previous video' and 'Next video' when that neighbour is a video),
 * ArrowLeft and ArrowRight, and a 40px swipe by touch or pen step one item and stop at
 * the ends. The item follows the finger and the next one comes in beside it, while the title, the caption and the Buttons
 * stay still; the Button at an end is disabled and focus moves to the other one, as Pagination does. Escape, the
 * backdrop and Close close it, and the Modal gives focus back to what opened it. A video item plays with the browser's
 * controls and its captions on; it never starts by itself, the arrows and a swipe on it are left to it, and it pauses
 * when the viewer steps away or closes.
 */
export default function Lightbox({ images, index, onIndexChange, isOpen, onClose, 'aria-label': ariaLabel, }: LightboxProps): React.JSX.Element | null;
/**
 * A thumbnail that opens the Lightbox: a button named 'Open image: <alt>' around a cropped Figure. A video's thumbnail
 * is its poster with a Play circle, named 'Play video: <alt>'. When the image or poster fails, a tile with 'Image not
 * loaded' takes its place in the same box, and it still opens the viewer.
 */
export declare function LightboxThumbnail({ image, onOpen }: {
    image: LightboxItem;
    onOpen: () => void;
}): React.JSX.Element;
export { Lightbox };
