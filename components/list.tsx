import React from 'react';

interface ListProps {
  items: React.ReactNode[];
  size?: 'body1' | 'body2';
  tone?: 'primary' | 'secondary';
  marker?: 'none' | 'dot' | 'number';
  className?: string;
  /**
   * The number the first item shows, with `marker="number"`. Ignored for other markers. Default none, so the list
   * starts at 1. It is the `start` attribute of the `<ol>`, so screen readers read the same numbers.
   */
  start?: number;
  /**
   * An `id` and classes for each `<li>`, matched to `items` by position. Leave a position `undefined` for an item
   * that needs neither. Default none. An `id` makes the item the target of an in-page link, such as a footnote. It
   * adds no role or name.
   */
  itemProps?: ({ id?: string; className?: string } | undefined)[];
}

const sizes = { body1: 'text-body1', body2: 'text-body2' };
const tones = { primary: 'text-fg-primary', secondary: 'text-fg-secondary' };

// Markers are the browser's own, set outside the text so a wrapped line stays
// aligned; they take the list's text color, so they follow `tone`.
const markers = { dot: 'list-disc pl-xlarge', number: 'list-decimal pl-xlarge' };

// A list, one line of text per item, a little apart. `marker` puts a dot or a
// number before each item; numbers use an <ol>.
export default function List({ items, size = 'body2', tone = 'primary', marker = 'none', className = '', start, itemProps }: ListProps) {
  const Tag = marker === 'number' ? 'ol' : 'ul';
  const markerClass = marker === 'none' ? '' : `${markers[marker]} `;
  return (
    <Tag
      {...(marker === 'number' ? { start } : undefined)}
      className={`flex flex-col gap-medium ${markerClass}${sizes[size]} ${tones[tone]} ${className}`}
    >
      {items.map((item, i) => (
        <li key={i} id={itemProps?.[i]?.id} className={itemProps?.[i]?.className}>
          {item}
        </li>
      ))}
    </Tag>
  );
}
