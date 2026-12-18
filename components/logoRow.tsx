'use client';
import React from 'react';
import NextLink from 'next/link';
import { focusRing } from './sharedStyles';

export interface LogoRowItem {
  /** The mark. It is decorative: the name is the text. */
  logo: React.ReactNode;
  name: string;
  /** Makes the item a link named by its name. A full web address (`http` or `https`) opens in a new tab. Any other address, `mailto:` and `tel:` included, opens in the same tab through Next's `Link`. */
  href?: string;
}

export interface LogoRowProps {
  items: LogoRowItem[];
  /**
   * `wrap` sets each logo beside its name in rows that wrap, with no boxes.
   * `boxed` puts each in a square box on the panel color, the logo over the name.
   * `ruled` sets them in one row with hairlines between, three across on a phone. Default `wrap`.
   */
  layout?: 'wrap' | 'boxed' | 'ruled';
  className?: string;
}

const listClass = {
  wrap: 'flex flex-wrap items-center gap-x-xxlarge gap-y-large',
  boxed: 'grid grid-cols-2 gap-large sm:grid-cols-4',
  // Each cell draws the line on its top and left; the list hides the ones on its outer edge
  ruled: 'grid grid-cols-3 [clip-path:inset(1px_0_0_1px)] sm:grid-flow-col sm:auto-cols-fr sm:grid-cols-none',
};

const itemClass = {
  wrap: 'flex min-w-0 items-center gap-medium',
  boxed: 'flex aspect-square min-w-0 flex-col items-center justify-center gap-medium rounded-container bg-background-panel p-large text-center',
  ruled: 'flex h-full min-w-0 flex-col items-center justify-center gap-medium border-l border-t border-misc-divider p-medium sm:p-large text-center',
};

// The ruled list clips its outer hairlines, which would cut a ring drawn outside the item. The ring there is drawn inside it.
const focusRingInside = 'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-fg-primary';

const isWebAddress = (href: string) => /^https?:\/\//i.test(href);

// Logos of the people who use the product. The name is the text; the logo is a picture of it.
export default function LogoRow({ items, layout = 'wrap', className = '' }: LogoRowProps) {
  return (
    <ul className={`${listClass[layout]} ${className}`.trim()}>
      {items.map((item) => {
        const content = (
          <>
            <span aria-hidden="true" className="flex shrink-0 items-center justify-center text-fg-primary">
              {item.logo}
            </span>
            <span className="min-w-0 max-w-full break-words text-subtitle2 text-fg-secondary">{item.name}</span>
          </>
        );
        // A linked item keeps the layout's own classes and adds the focus ring
        const classes = `${itemClass[layout]}${item.href ? ` ${layout === 'ruled' ? focusRingInside : focusRing}` : ''}`;
        return (
          <li key={item.name} className="min-w-0">
            {!item.href ? (
              <div className={classes}>{content}</div>
            ) : isWebAddress(item.href) ? (
              <a href={item.href} target="_blank" rel="noopener noreferrer" className={classes}>
                {content}
                <span className="sr-only">, opens in a new tab</span>
              </a>
            ) : (
              <NextLink href={item.href} className={classes}>
                {content}
              </NextLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export { LogoRow };
