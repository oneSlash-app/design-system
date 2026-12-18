import React from 'react';
import { Check } from 'lucide-react';
import Icon from '../components/icon';

const sizes = { body1: 'text-body1', body2: 'text-body2' };

/** A list with a check before each line, for what a plan or a card comes with. Shared by `Card` and later parts, not public. */
export function CheckList({ items, size = 'body2' }: { items: React.ReactNode[]; size?: 'body1' | 'body2' }) {
  return (
    <ul className={`flex flex-col gap-medium ${sizes[size]} text-fg-primary`}>
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-medium">
          <Icon icon={Check} size="small" color="success" className="mt-0.5 shrink-0" />
          <span className="min-w-0 break-words">{item}</span>
        </li>
      ))}
    </ul>
  );
}
