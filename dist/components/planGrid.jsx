import React from 'react';
import Heading from './heading';
import { CheckList } from '../internal/checkList';
// One column on a phone, one per plan from md (2 to 4). Written out so Tailwind sees each class.
var across = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' };
// Raised uses the overlay shadow, the one shadow token. It has no edge in dark mode, so a ring draws it, as a Menu does.
var raised = 'bg-background-elevated shadow-overlay dark:ring-1 dark:ring-misc-divider';
var cx = function () {
    var parts = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        parts[_i] = arguments[_i];
    }
    return parts.filter(Boolean).join(' ');
};
// The plans of a product side by side. Reading order is list order.
export default function PlanGrid(_a) {
    var plans = _a.plans, _b = _a.layout, layout = _b === void 0 ? 'boxes' : _b, _c = _a.highlight, highlight = _c === void 0 ? 'border' : _c, _d = _a.headingLevel, headingLevel = _d === void 0 ? 3 : _d, _e = _a.className, className = _e === void 0 ? '' : _e;
    var boxes = layout === 'boxes';
    var count = Math.min(4, Math.max(1, plans.length));
    return (<ul className={cx('grid grid-cols-1 gap-large', across[count], className)}>
      {plans.map(function (plan) {
            var on = !!plan.highlight;
            var stand = on && highlight === 'raised';
            var framed = on && highlight === 'border';
            return (<li key={plan.id} className={cx('flex min-w-0 flex-col gap-large p-large', 
                // The open look has a straight rule on top, so it has corners only when it is raised
                (boxes || stand) && 'rounded-container', 
                // A border on every plan keeps the content from moving when one is highlighted
                boxes ? 'border-2' : 'border-t-2', framed ? 'border-fg-primary' : boxes ? 'border-transparent' : 'border-misc-divider', stand ? raised : boxes && 'bg-background-panel')}>
            <div className="flex flex-col gap-medium">
              <div className="flex flex-wrap items-center gap-medium">
                <Heading level={headingLevel} size="h6" className="min-w-0 break-words">
                  {plan.name}
                </Heading>
                {plan.tag}
              </div>
              <div className="flex min-w-0 flex-col gap-small">
                <span className={cx('min-w-0 break-words text-fg-primary', boxes ? 'text-h5' : 'text-h3')}>{plan.price}</span>
                {plan.period && <span className="min-w-0 break-words text-body2 text-fg-secondary">{plan.period}</span>}
              </div>
            </div>
            {boxes ? (<CheckList items={plan.features}/>) : (<ul className="flex flex-col divide-y divide-misc-divider border-y border-misc-divider text-body2 text-fg-primary">
                {plan.features.map(function (feature, i) { return (<li key={i} className="min-w-0 break-words py-medium">
                    {feature}
                  </li>); })}
              </ul>)}
            {plan.action && <div className="mt-auto">{plan.action}</div>}
          </li>);
        })}
    </ul>);
}
export { PlanGrid };
