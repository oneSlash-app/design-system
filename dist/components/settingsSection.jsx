'use client';
import React, { useId } from 'react';
import Heading from './heading';
// A hairline, a title, a description and then the controls. Reads as one block, so it never splits.
export default function SettingsSection(_a) {
    var title = _a.title, description = _a.description, children = _a.children, _b = _a.tone, tone = _b === void 0 ? 'default' : _b, id = _a.id, _c = _a.level, level = _c === void 0 ? 2 : _c;
    var generated = useId();
    var titleId = id ? "".concat(id, "-title") : generated;
    var danger = tone === 'danger';
    return (<section id={id} aria-labelledby={titleId} className={"flex flex-col gap-large border-t pt-large ".concat(danger ? 'border-error-main' : 'border-misc-divider')}>
      <div className="flex flex-col gap-small">
        <Heading level={level} id={titleId} color={danger ? 'danger' : 'default'}>
          {title}
        </Heading>
        {description && <p className="text-body2 text-fg-secondary">{description}</p>}
      </div>
      <div className="flex flex-col gap-medium">{children}</div>
    </section>);
}
// Sections in one column, two from md up. A grid, so a section is never cut across columns.
export function SettingsColumns(_a) {
    var children = _a.children;
    return <div className="grid grid-cols-1 items-start gap-xlarge md:grid-cols-2">{children}</div>;
}
// A side nav beside its content from md up. On a phone the nav is the page and an item opens its content, so only one shows at a time.
export function SettingsLayout(_a) {
    var nav = _a.nav, children = _a.children, showContent = _a.showContent, back = _a.back;
    return (<div className="grid grid-cols-1 items-start gap-xlarge md:grid-cols-[16rem_minmax(0,1fr)]">
      <div className={showContent ? 'hidden md:block' : 'block'}>{nav}</div>
      <div className={"flex-col gap-large ".concat(showContent ? 'flex' : 'hidden md:flex')}>
        {back && <div className="md:hidden">{back}</div>}
        {children}
      </div>
    </div>);
}
export { SettingsSection };
