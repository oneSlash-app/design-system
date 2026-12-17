'use client';
import React from 'react';
import Paragraph from './paragraph';
import { Cluster, Grid } from './layout';
import { RiseLines } from '../internal/riseLines';
import { Pill } from '../internal/pill';
// Full class names so Tailwind sees them
var sizes = { page: 'text-h3 md:text-h2', display: 'text-h3 md:text-h1' };
// The window less the header and less the panel's inset (--os-hero-inset from SiteSection spacing="none"). Under the
// header the section pads its content by the bar's height, which adds the bar back, so the hero ends at the window's foot.
var windowHeight = 'min-h-[calc(100svh-var(--os-header-offset,0px)-var(--os-hero-inset,0px))]';
export default function Hero(_a) {
    var _b = _a.layout, layout = _b === void 0 ? 'centered' : _b, title = _a.title, _c = _a.titleSize, titleSize = _c === void 0 ? 'page' : _c, _d = _a.titleMotion, titleMotion = _d === void 0 ? 'none' : _d, pill = _a.pill, mark = _a.mark, lede = _a.lede, actions = _a.actions, note = _a.note, media = _a.media, mediaPlacement = _a.mediaPlacement, _e = _a.height, height = _e === void 0 ? 'content' : _e, foot = _a.foot, id = _a.id;
    var centered = layout === 'centered';
    var beside = layout === 'split' && (mediaPlacement !== null && mediaPlacement !== void 0 ? mediaPlacement : 'beside') === 'beside';
    var tall = height === 'window';
    // The words and actions, spaced as PageHeader and the released landing-hero examples
    var words = (<div className={"flex flex-col gap-xxlarge ".concat(centered ? 'items-center text-center' : 'items-start')}>
      <div className={"flex flex-col gap-large ".concat(centered ? 'items-center' : 'items-start')}>
        {mark}
        {pill && <Pill href={pill.href}>{pill.label}</Pill>}
        <h1 className={"".concat(sizes[titleSize], " break-words text-fg-primary")}>
          <RiseLines lines={title} motion={titleMotion}/>
        </h1>
        {lede && (<Paragraph tone="secondary" measure="lede" className={centered ? 'mx-auto' : ''}>
            {lede}
          </Paragraph>)}
      </div>
      {(actions || note) && (<div className={"flex flex-col gap-medium ".concat(centered ? 'items-center' : 'items-start')}>
          {actions && <Cluster className={centered ? 'justify-center' : ''}>{actions}</Cluster>}
          {note && (<Paragraph tone="secondary" size="body2" measure="none">
              {note}
            </Paragraph>)}
        </div>)}
    </div>);
    var content = !media ? (words) : beside ? (<Grid columns={2} gap="giant">
      {words}
      {media}
    </Grid>) : (<div className="flex flex-col gap-xxlarge">
      {words}
      {media}
    </div>);
    if (!tall)
        return <div id={id}>{content}</div>;
    // min-h, never h: a long title grows the hero. The words sit in the middle of the free space, the foot at the bottom.
    return (<div id={id} className={"flex flex-col ".concat(windowHeight)}>
      <div className="flex flex-1 flex-col justify-center py-giant">{content}</div>
      {foot && <div className="pb-large">{foot}</div>}
    </div>);
}
export { Hero };
