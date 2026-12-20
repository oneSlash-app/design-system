import React from 'react';
import { ChevronRight } from 'lucide-react';
import Link from './link';
import Icon from './icon';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  /** The trail from the top to the current page. The last item is the current page and is not a link. */
  items: BreadcrumbItem[];
  'aria-label'?: string;
}

// Where a page sits: a linked trail with the current page last. It wraps on a narrow screen and never
// scrolls sideways. Fewer than two items shows nothing.
export default function Breadcrumb({ items, 'aria-label': ariaLabel = 'Breadcrumb' }: BreadcrumbProps) {
  if (items.length < 2) return null;
  const last = items.length - 1;
  return (
    <nav aria-label={ariaLabel}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-body2">
        {items.map((item, i) => (
          <li key={i} className="flex min-w-0 items-center gap-1">
            {i === last || !item.href ? (
              <span
                {...(i === last && { 'aria-current': 'page' as const })}
                className={`break-words min-w-0 ${i === last ? 'text-fg-primary' : 'text-fg-secondary'}`}
              >
                {item.label}
              </span>
            ) : (
              <Link href={item.href} size="body2" className="break-words">
                {item.label}
              </Link>
            )}
            {i < last && <Icon icon={<ChevronRight />} size="small" color="secondary" className="shrink-0" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}
