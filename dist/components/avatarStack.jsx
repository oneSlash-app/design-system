'use client';
import React from 'react';
import UserImage from './userImage';
import { focusRing } from './sharedStyles';
import { peopleLabel } from '../internal/people';
var ring = 'rounded-full border-2 border-background-default';
// Overlapping faces for the people on a thing. Past `max` the last circle counts the rest.
export default function AvatarStack(_a) {
    var people = _a.people, _b = _a.max, max = _b === void 0 ? 4 : _b, _c = _a.size, size = _c === void 0 ? 24 : _c, _d = _a.grayscale, grayscale = _d === void 0 ? false : _d, ariaLabel = _a["aria-label"], onClick = _a.onClick, ariaHasPopup = _a["aria-haspopup"], ariaExpanded = _a["aria-expanded"];
    if (people.length === 0)
        return null;
    var over = people.length > max;
    var shown = over ? people.slice(0, Math.max(0, max - 1)) : people;
    var label = ariaLabel !== null && ariaLabel !== void 0 ? ariaLabel : peopleLabel(people.map(function (p) { return p.name; }));
    var overlap = function (i) { return (i > 0 ? ' -ml-2' : ''); };
    var faces = (<>
      {shown.map(function (p, i) { return (<span key={i} className={"inline-flex shrink-0 ".concat(ring).concat(overlap(i))}>
          <UserImage userHandle={p.name} userImgUrl={p.imageUrl} size={size} grayscale={grayscale} decorative/>
        </span>); })}
      {over && (<span aria-hidden="true" style={{ width: size + 4, height: size + 4 }} className={"inline-flex shrink-0 items-center justify-center bg-background-accent200 text-fg-primary text-caption ".concat(ring).concat(overlap(shown.length))}>
          +{people.length - shown.length}
        </span>)}
    </>);
    if (onClick) {
        return (<button type="button" aria-label={label} aria-haspopup={ariaHasPopup} aria-expanded={ariaExpanded} onClick={onClick} className={"inline-flex cursor-pointer items-center rounded-full ".concat(focusRing)}>
        {faces}
      </button>);
    }
    return (<span role="img" aria-label={label} className="inline-flex items-center">
      {faces}
    </span>);
}
