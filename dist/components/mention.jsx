import React from 'react';
import NextLink from 'next/link';
import { focusRing } from './sharedStyles';
/**
 * A name in running text that points at a person or the agent, such as '@Dana Lee' in a message.
 * It sits inside a `Paragraph` and wraps with the line. A mention of the reader has the accent fill and
 * heavier text, and hidden text '(you)', so color is never the only sign.
 */
export default function Mention(_a) {
    var name = _a.name, _b = _a.self, self = _b === void 0 ? false : _b, href = _a.href;
    var classes = "rounded px-1 box-decoration-clone ".concat(self ? 'bg-accent-main text-accent-contrast font-semibold' : 'bg-background-accent200 text-fg-primary font-medium');
    var content = (<>
      @{name}
      {self && <span className="sr-only"> (you)</span>}
    </>);
    if (href === undefined)
        return <span className={classes}>{content}</span>;
    var linkClasses = "".concat(classes, " hover:underline ").concat(focusRing);
    return href.startsWith('/') ? (<NextLink href={href} className={linkClasses}>{content}</NextLink>) : (<a href={href} className={linkClasses}>{content}</a>);
}
export { Mention };
