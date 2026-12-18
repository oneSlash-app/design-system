'use client';
import React from 'react';
import NextLink from 'next/link';
import { Lock } from 'lucide-react';
import Icon from './icon';
import Heading from './heading';
import Paragraph from './paragraph';
import Tag from './tag';
import { CheckList } from '../internal/checkList';
// The picture grows on hover and on focus anywhere in the card. The grow is behind motion-safe, so reduced motion keeps it
// still whatever order the CSS comes in (a motion-reduce:scale-100 lost to group-hover in the built CSS).
var grow = 'transition-transform duration-[var(--os-duration-section)] ease-section motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-within:scale-[1.04] motion-reduce:transition-none';
// The link's cover fills the card, so the whole card takes the click. The focus ring is drawn on the cover, around the card.
var cover = 'after:absolute after:inset-0 after:rounded-container focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-fg-primary';
export default function Card(_a) {
    var _b = _a.look, look = _b === void 0 ? 'box' : _b, _c = _a.wordsAt, wordsAt = _c === void 0 ? 'top' : _c, _d = _a.picturePlacement, picturePlacement = _d === void 0 ? 'top' : _d, icon = _a.icon, number = _a.number, picture = _a.picture, pictureRatio = _a.pictureRatio, label = _a.label, title = _a.title, meta = _a.meta, body = _a.body, tag = _a.tag, locked = _a.locked, _e = _a.accent, accent = _e === void 0 ? false : _e, checks = _a.checks, href = _a.href, _f = _a.external, external = _f === void 0 ? false : _f, _g = _a.headingLevel, headingLevel = _g === void 0 ? 3 : _g, _h = _a.className, className = _h === void 0 ? '' : _h;
    // Secondary text is under 4.5:1 on the accent fill in dark mode, so an accent card sets all its words in the primary color
    var tone = accent ? 'primary' : 'secondary';
    var quiet = accent ? 'text-fg-primary' : 'text-fg-secondary';
    var fill = accent ? 'bg-background-accent200' : look === 'box' ? 'bg-background-panel' : '';
    var box = look === 'box' ? 'rounded-container p-large md:p-xxlarge' : '';
    var frame = picture ? (pictureRatio ? (<div className="relative overflow-hidden rounded-container [&_img]:absolute [&_img]:inset-0 [&_img]:h-full [&_img]:w-full [&_img]:object-cover" style={{ aspectRatio: pictureRatio }}>
        <div className={"absolute inset-0 ".concat(grow)}>{picture}</div>
      </div>) : (<div className="overflow-hidden rounded-container">
        <div className={grow}>{picture}</div>
      </div>)) : null;
    var titleText = href ? (external ? (<a href={href} target="_blank" rel="noopener noreferrer" className={cover}>
        {title}
        <span className="sr-only">, opens in a new tab</span>
      </a>) : (<NextLink href={href} className={cover}>
        {title}
      </NextLink>)) : (title);
    var heading = (<Heading level={headingLevel} size="h6" className="min-w-0 break-words">
      {titleText}
    </Heading>);
    return (<article className={"group relative flex min-w-0 flex-col gap-large ".concat(fill, " ").concat(box, " ").concat(className)}>
      {picturePlacement === 'top' && frame}
      {icon && <Icon name={icon} color="primary"/>}
      {number !== undefined && (<span className={"font-mono text-body2 ".concat(quiet)}>{String(number).padStart(2, '0')}</span>)}
      <div className={"flex flex-col gap-medium ".concat(wordsAt === 'foot' ? 'mt-auto' : '')}>
        {label ? (<div className="flex flex-wrap items-center gap-medium">
            <span className={"font-mono text-caption ".concat(quiet)}>{label}</span>
            {tag}
          </div>) : null}
        {!label && tag ? (<div className="flex flex-wrap items-center gap-medium">
            {heading}
            {tag}
          </div>) : (heading)}
        {meta && (<Paragraph size="caption" tone={tone} measure="none">
            {meta}
          </Paragraph>)}
        {body && (<Paragraph size="body2" tone={tone} measure="none">
            {body}
          </Paragraph>)}
        {locked && (<div>
            <Tag variant="contained" size="small" icon={Lock} label={locked}/>
          </div>)}
        {checks && checks.length > 0 && <CheckList items={checks}/>}
      </div>
      {picturePlacement === 'foot' && frame}
    </article>);
}
export { Card };
