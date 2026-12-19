'use client';
import React from 'react';
import UserImage from './userImage';
import { focusRing } from './sharedStyles';
import { peopleLabel } from '../internal/people';
const ring = 'rounded-full border-2 border-background-default';
// Overlapping faces for the people on a thing. Past `max` the last circle counts the rest.
export default function AvatarStack({ people, max = 4, size = 24, grayscale = false, 'aria-label': ariaLabel, onClick, 'aria-haspopup': ariaHasPopup, 'aria-expanded': ariaExpanded, }) {
    if (people.length === 0)
        return null;
    const over = people.length > max;
    const shown = over ? people.slice(0, Math.max(0, max - 1)) : people;
    const label = ariaLabel ?? peopleLabel(people.map((p) => p.name));
    const overlap = (i) => (i > 0 ? ' -ml-2' : '');
    const faces = (<>
      {shown.map((p, i) => (<span key={i} className={`inline-flex shrink-0 ${ring}${overlap(i)}`}>
          <UserImage userHandle={p.name} userImgUrl={p.imageUrl} size={size} grayscale={grayscale} decorative/>
        </span>))}
      {over && (<span aria-hidden="true" style={{ width: size + 4, height: size + 4 }} className={`inline-flex shrink-0 items-center justify-center bg-background-accent200 text-fg-primary text-caption ${ring}${overlap(shown.length)}`}>
          +{people.length - shown.length}
        </span>)}
    </>);
    if (onClick) {
        return (<button type="button" aria-label={label} aria-haspopup={ariaHasPopup} aria-expanded={ariaExpanded} onClick={onClick} className={`inline-flex cursor-pointer items-center rounded-full ${focusRing}`}>
        {faces}
      </button>);
    }
    return (<span role="img" aria-label={label} className="inline-flex items-center">
      {faces}
    </span>);
}
