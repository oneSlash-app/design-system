'use client';
import React from 'react';
import NextLink from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Icon from './icon';
import Figure from './figure';
import Image from './image';
import { pressable } from '../internal/press';
import { focusRing } from './sharedStyles';
// A link set as a card: the title, a caption, and an arrow that moves off the corner.
export default function LinkCard(_a) {
    var href = _a.href, title = _a.title, caption = _a.caption, description = _a.description, image = _a.image, _b = _a.external, external = _b === void 0 ? false : _b, _c = _a.className, className = _c === void 0 ? '' : _c;
    var text = (<span className="flex flex-col gap-small">
      <span className="text-subtitle1 text-fg-primary">
        {title}
        {external && <span className="sr-only">, opens in a new tab</span>}
      </span>
      {description && <span className="text-body2 text-fg-secondary">{description}</span>}
      {caption && <span className="font-mono text-caption text-fg-secondary">{caption}</span>}
    </span>);
    var arrow = (<Icon icon={ArrowUpRight} size="small" color="secondary" className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"/>);
    var look = "rounded-container bg-background-panel p-large transition-colors hover:bg-background-accent200 motion-reduce:transition-none ".concat(focusRing, " ").concat(className);
    var content = image ? (<>
      <Figure crop={16 / 9} radius="control">
        <Image src={image.src} alt={image.alt}/>
      </Figure>
      <span className="flex items-center justify-between gap-xxlarge">
        {text}
        {arrow}
      </span>
    </>) : (<>
      {text}
      {arrow}
    </>);
    var classes = image ? "group flex flex-col gap-medium ".concat(look) : "group flex items-center justify-between gap-xxlarge ".concat(look);
    if (external) {
        return (<a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...pressable('flat')}>
        {content}
      </a>);
    }
    return (<NextLink href={href} className={classes} {...pressable('flat')}>
      {content}
    </NextLink>);
}
