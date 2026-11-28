'use client';
import React from 'react';
import IconSlot, { type IconSource } from './iconSlot';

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
  /**
   * Hides the avatar from assistive tech (`aria-hidden`, no name, an empty `alt` on a picture), for an
   * avatar that sits beside the same name in text, so the name is not read twice. All three forms.
   */
  decorative?: boolean;
}

function getColorSeed(userHandle: string): string {
  const words = userHandle.trim().split(/\s+/);
  let letters = words.map(word => word.charAt(0).toLowerCase());
  if (letters.length === 1 && words[0].length >= 2) {
    letters.push(words[0].charAt(1).toLowerCase());
  } else if (letters.length > 2) {
    letters = letters.slice(0, 2);
  } else if (letters.length === 0) {
    letters = ['x', 'x'];
  }
  return letters.join('');
}

function getHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
}

export default function UserImage({
  userHandle,
  userImgUrl,
  grayscale = false,
  size,
  referrerPolicy,
  icon,
  decorative = false,
}: UserImageProps) {
  if (icon) {
    const diameter = size ?? 24;
    return (
      <div
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : userHandle}
        aria-hidden={decorative || undefined}
        style={size !== undefined ? { width: size, height: size } : undefined}
        className="flex items-center justify-center flex-shrink-0 w-6 h-6 rounded-full overflow-hidden bg-secondary-main text-secondary-contrast"
      >
        <IconSlot icon={icon} size={Math.round(diameter / 2)} />
      </div>
    );
  }

  const displayInitial = userHandle.charAt(0).toUpperCase() || 'A';
  const seed = getColorSeed(userHandle);
  const hue = Math.abs(getHash(seed)) % 360;

  const saturation = grayscale ? 0 : 80;
  // DESIGN-TOKEN EXCEPTION: avatar backgrounds are derived from a hash of the
  // user handle (per-user identity color), so they cannot map to a static token.
  // Light mode: vibrant pastel
  const lightBg = `hsl(${hue}, ${saturation}%, 80%)`;
  // Dark mode: darker, vibrant variant
  const darkBg = `hsl(${hue}, ${saturation}%, 30%)`;

  return (
    // Per-user hue computed in JS, not a theme token, so the dark: variant stays here (one of the two documented
    // `dark:` exemptions, see the overlay rings in Menu/Popover/Modal). The dark: variant follows whatever dark variant the app's preset/@theme defines (class-only or OS-aware).
    <div
      // A picture is named by its alt; an initial alone is not a name, so the circle carries it
      role={userImgUrl || decorative ? undefined : 'img'}
      aria-label={userImgUrl || decorative ? undefined : userHandle}
      aria-hidden={decorative || undefined}
      style={{
        '--light-bg': lightBg,
        '--dark-bg': darkBg,
        // The classes below set the default 24px; a size overrides them, with the initial at the same 2:3 ratio
        ...(size !== undefined && { width: size, height: size, fontSize: (size * 2) / 3 }),
      } as React.CSSProperties}
      className="flex items-center justify-center w-6 h-6 rounded-full overflow-hidden bg-[var(--light-bg)] dark:bg-[var(--dark-bg)] text-fg-primary"
    >
      {userImgUrl ? (
        <img
          src={userImgUrl}
          alt={decorative ? '' : userHandle}
          referrerPolicy={referrerPolicy}
          className="w-full h-full object-cover rounded-full"
        />
      ) : (
        <span className={`${size === undefined ? 'text-body1' : 'leading-none'} text-fg-primary`}>
          {displayInitial}
        </span>
      )}
    </div>
  );
}