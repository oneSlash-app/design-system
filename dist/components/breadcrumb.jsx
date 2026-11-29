import React from 'react';
import { ChevronRight } from 'lucide-react';
import Link from './link';
import Icon from './icon';
// Where a page sits: a linked trail with the current page last. It wraps on a narrow screen and never
// scrolls sideways. Fewer than two items shows nothing.
export default function Breadcrumb(_a) {
    var items = _a.items, _b = _a["aria-label"], ariaLabel = _b === void 0 ? 'Breadcrumb' : _b;
    if (items.length < 2)
        return null;
    var last = items.length - 1;
    return (<nav aria-label={ariaLabel}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-body2">
        {items.map(function (item, i) { return (<li key={i} className="flex min-w-0 items-center gap-1">
            {i === last || !item.href ? (<span {...(i === last && { 'aria-current': 'page' })} className={"break-words min-w-0 ".concat(i === last ? 'text-fg-primary' : 'text-fg-secondary')}>
                {item.label}
              </span>) : (<Link href={item.href} size="body2" className="break-words">
                {item.label}
              </Link>)}
            {i < last && <Icon icon={ChevronRight} size="small" color="secondary" className="shrink-0"/>}
          </li>); })}
      </ol>
    </nav>);
}
