import React from 'react';
import Heading from './heading';
import { CheckList } from '../internal/checkList';

export interface PlanGridPlan {
  id: string;
  name: string;
  /** The amount, such as `$8`. It wraps when it is long. */
  price: React.ReactNode;
  /** What the price covers, such as `per member per month`. */
  period?: React.ReactNode;
  /** A static tag, such as a `Tag` that says 'Save 33%'. Never a clickable one. */
  tag?: React.ReactNode;
  features: React.ReactNode[];
  /** Goes last in the plan, such as a `Button`. A plan without one has no empty space at the foot. */
  action?: React.ReactNode;
  /** Makes this plan stand out, as `highlight` on the grid says. Give it to one plan at most. It is only seen, not heard: add a `tag`, such as 'Most popular', so a screen reader hears it too. */
  highlight?: boolean;
}

export interface PlanGridProps {
  plans: PlanGridPlan[];
  /** `boxes` sets each plan in a box on the panel color, with its features in a check list. `columns` has no boxes: a large price and features between hairlines. Default `boxes`. */
  layout?: 'boxes' | 'columns';
  /** How the highlighted plan stands out: a border in the primary color, or `raised` with the overlay shadow. Both are only seen: give that plan a `tag` too. Default `border`. */
  highlight?: 'border' | 'raised';
  /** The plan names' element. Pick the one that fits the page's outline. Default 3. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

// One column on a phone, one per plan from md (2 to 4). Written out so Tailwind sees each class.
const across: Record<number, string> = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' };

// Raised uses the overlay shadow, the one shadow token. It has no edge in dark mode, so a ring draws it, as a Menu does.
const raised = 'bg-background-elevated shadow-overlay dark:ring-1 dark:ring-misc-divider';

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

// The plans of a product side by side. Reading order is list order.
export default function PlanGrid({ plans, layout = 'boxes', highlight = 'border', headingLevel = 3, className = '' }: PlanGridProps) {
  const boxes = layout === 'boxes';
  const count = Math.min(4, Math.max(1, plans.length));

  return (
    <ul className={cx('grid grid-cols-1 gap-large', across[count], className)}>
      {plans.map((plan) => {
        const on = !!plan.highlight;
        const stand = on && highlight === 'raised';
        const framed = on && highlight === 'border';
        return (
          <li
            key={plan.id}
            className={cx(
              'flex min-w-0 flex-col gap-large p-large',
              // The open look has a straight rule on top, so it has corners only when it is raised
              (boxes || stand) && 'rounded-container',
              // A border on every plan keeps the content from moving when one is highlighted
              boxes ? 'border-2' : 'border-t-2',
              framed ? 'border-fg-primary' : boxes ? 'border-transparent' : 'border-misc-divider',
              stand ? raised : boxes && 'bg-background-panel',
            )}
          >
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
            {boxes ? (
              <CheckList items={plan.features} />
            ) : (
              <ul className="flex flex-col divide-y divide-misc-divider border-y border-misc-divider text-body2 text-fg-primary">
                {plan.features.map((feature, i) => (
                  <li key={i} className="min-w-0 break-words py-medium">
                    {feature}
                  </li>
                ))}
              </ul>
            )}
            {plan.action && <div className="mt-auto">{plan.action}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export { PlanGrid };
