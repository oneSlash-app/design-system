import React from 'react';
import NextLink from 'next/link';
import { focusRing } from './sharedStyles';

interface MentionProps {
  /** The name after the @: a person, or the agent ('Acme Agent') */
  name: string;
  /** The reader is the one named. It stands out more, and a screen reader hears '(you)'. Default false. */
  self?: boolean;
  /** Makes the mention a link, e.g. to the person's profile. A path goes through `next/link`. */
  href?: string;
}

/**
 * A name in running text that points at a person or the agent, such as '@Dana Lee' in a message.
 * It sits inside a `Paragraph` and wraps with the line. A mention of the reader has the accent fill and
 * heavier text, and hidden text '(you)', so color is never the only sign.
 */
export default function Mention({ name, self = false, href }: MentionProps) {
  const classes = `rounded px-1 box-decoration-clone ${
    self ? 'bg-accent-main text-accent-contrast font-semibold' : 'bg-background-accent200 text-fg-primary font-medium'
  }`;
  const content = (
    <>
      @{name}
      {self && <span className="sr-only"> (you)</span>}
    </>
  );
  if (href === undefined) return <span className={classes}>{content}</span>;
  const linkClasses = `${classes} hover:underline ${focusRing}`;
  return href.startsWith('/') ? (
    <NextLink href={href} className={linkClasses}>{content}</NextLink>
  ) : (
    <a href={href} className={linkClasses}>{content}</a>
  );
}

export { Mention };
