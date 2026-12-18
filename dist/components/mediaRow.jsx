import React from 'react';
import Icon from './icon';
import Heading from './heading';
import Paragraph from './paragraph';
import { CheckList } from '../internal/checkList';
// Words and media in two columns from lg. The words come first in the markup, so reading order and Tab order are the same on
// every width; `side="start"` only moves the media to the left of the words on a wide window.
export default function MediaRow(_a) {
    var title = _a.title, body = _a.body, items = _a.items, proof = _a.proof, media = _a.media, _b = _a.side, side = _b === void 0 ? 'end' : _b, _c = _a.headingLevel, headingLevel = _c === void 0 ? 3 : _c, _d = _a.className, className = _d === void 0 ? '' : _d;
    var itemLevel = (headingLevel + 1);
    return (<article className={"grid grid-cols-1 items-center gap-xxlarge lg:grid-cols-2 lg:gap-giant ".concat(className).trim()}>
      <div className={"flex min-w-0 flex-col gap-large ".concat(side === 'start' ? 'lg:order-2' : '').trim()}>
        <Heading level={headingLevel} size="h5" className="break-words">
          {title}
        </Heading>
        {body && (<Paragraph size="body1" tone="secondary" measure="body">
            {body}
          </Paragraph>)}
        {items && items.length > 0 && (<ul className="flex flex-col gap-large">
            {items.map(function (item, i) { return (<li key={i} className="flex items-start gap-large">
                <Icon name={item.icon} color="primary" className="mt-0.5 shrink-0"/>
                <div className="flex min-w-0 flex-col gap-small">
                  <Heading level={itemLevel} size="subtitle1" className="break-words">
                    {item.title}
                  </Heading>
                  {item.body && (<Paragraph size="body2" tone="secondary" measure="none">
                      {item.body}
                    </Paragraph>)}
                </div>
              </li>); })}
          </ul>)}
        {proof && <CheckList items={[proof]}/>}
      </div>
      <div className={"min-w-0 ".concat(side === 'start' ? 'lg:order-1' : '').trim()}>{media}</div>
    </article>);
}
// A stack of rows. With `alternate` the first row keeps its media at the end, the second at the start, and so on.
export function MediaRows(_a) {
    var _b = _a.alternate, alternate = _b === void 0 ? false : _b, children = _a.children, _c = _a.className, className = _c === void 0 ? '' : _c;
    var n = 0;
    var rows = React.Children.toArray(children).map(function (child) {
        var _a;
        if (!alternate || !React.isValidElement(child) || child.type !== MediaRow)
            return child;
        var i = n++;
        return React.cloneElement(child, { side: (_a = child.props.side) !== null && _a !== void 0 ? _a : (i % 2 === 1 ? 'start' : 'end') });
    });
    return <div className={"flex flex-col gap-giant ".concat(className).trim()}>{rows}</div>;
}
export { MediaRow };
