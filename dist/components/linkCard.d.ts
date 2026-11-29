import React from 'react';
interface LinkCardProps {
    href: string;
    title: string;
    /** A small line under the title, in the mono face. */
    caption?: string;
    /** A body2 line under the title that says what is there. */
    description?: string;
    /** An image on top of the card, cropped to 16:9. Its alt text joins the link's name: use "" when the title says it all. */
    image?: {
        src: string;
        alt: string;
    };
    /** Opens the link in a new tab (`target="_blank"`, `rel="noopener noreferrer"`) and says so to a screen reader. */
    external?: boolean;
    className?: string;
}
export default function LinkCard({ href, title, caption, description, image, external, className }: LinkCardProps): React.JSX.Element;
export {};
