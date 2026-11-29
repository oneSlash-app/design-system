import React from 'react';
export interface LightboxImage {
    src: string;
    /** Required: it names the thumbnail, titles the viewer when there is no caption, and stands in for an image that fails. */
    alt: string;
    /** Shown under the image, and as the viewer's title. */
    caption?: string;
}
interface LightboxProps {
    images: LightboxImage[];
    /** The image shown, counted from 0. */
    index: number;
    onIndexChange: (index: number) => void;
    isOpen: boolean;
    onClose: () => void;
    /** Names the dialog. Defaults to 'Image viewer'. The visible title is the image's caption or alt text. */
    'aria-label'?: string;
}
/**
 * Images in a full-size Modal: the image fits the viewport, its caption under it, and '2 of 5' after the title.
 * 'Previous image' and 'Next image', ArrowLeft and ArrowRight, and a 40px swipe on touch step one image and stop at
 * the ends; the Button at an end is disabled and focus moves to the other one, as Pagination does. Escape, the
 * backdrop and Close close it, and the Modal gives focus back to what opened it. Images only: no video.
 */
export default function Lightbox({ images, index, onIndexChange, isOpen, onClose, 'aria-label': ariaLabel, }: LightboxProps): React.JSX.Element | null;
/**
 * A thumbnail that opens the Lightbox: a button named 'Open image: <alt>' around a cropped Figure. When its image
 * fails, a tile with 'Image not loaded' takes its place in the same box, and it still opens the viewer.
 */
export declare function LightboxThumbnail({ image, onOpen }: {
    image: LightboxImage;
    onOpen: () => void;
}): React.JSX.Element;
export { Lightbox };
