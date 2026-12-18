import React from 'react';
import { Check } from 'lucide-react';
import Icon from '../components/icon';
var sizes = { body1: 'text-body1', body2: 'text-body2' };
/** A list with a check before each line, for what a plan or a card comes with. Shared by `Card` and later parts, not public. */
export function CheckList(_a) {
    var items = _a.items, _b = _a.size, size = _b === void 0 ? 'body2' : _b;
    return (<ul className={"flex flex-col gap-medium ".concat(sizes[size], " text-fg-primary")}>
      {items.map(function (item, i) { return (<li key={i} className="flex items-start gap-medium">
          <Icon icon={Check} size="small" color="success" className="mt-0.5 shrink-0"/>
          <span className="min-w-0 break-words">{item}</span>
        </li>); })}
    </ul>);
}
