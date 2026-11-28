import React from 'react';
import { type IconSource } from './iconSlot';
interface UserImageProps {
    userHandle: string;
    userImgUrl?: string;
    grayscale?: boolean;
    /** Diameter in pixels. Defaults to 24. The initial scales with it. */
    size?: number;
    /** Passed to the `<img>`, e.g. `no-referrer` for hosts that refuse requests carrying a referrer */
    referrerPolicy?: React.HTMLAttributeReferrerPolicy;
    /** Shows this icon on the panel background in place of a picture or an initial: an agent's avatar. `userHandle` stays its accessible name. A Lucide name, an icon component or an element. */
    icon?: IconSource;
}
export default function UserImage({ userHandle, userImgUrl, grayscale, size, referrerPolicy, icon, }: UserImageProps): React.JSX.Element;
export {};
