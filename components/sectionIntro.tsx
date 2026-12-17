import React from 'react';
import { RiseLines } from '../internal/riseLines';
import { Pill } from '../internal/pill';

// The id a section heading carries, made from its own text, so every section
// has a link (/about#design-philosophy) without each page naming one.
// Built at run time: the tsconfig targets ES5, which has no \p{...} in a literal.
const NOT_A_LETTER_OR_NUMBER = new RegExp('[^\\p{L}\\p{N}]+', 'gu');

export function headingId(text: string): string | undefined {
  const id = text
    .toLowerCase()
    .replace(NOT_A_LETTER_OR_NUMBER, '-')
    .replace(/^-|-$/g, '');
  return id || undefined;
}

interface SectionIntroProps {
  /** The section's name. It is the heading, so a contents list shows it. */
  name: string;
  /** The point the section makes, set large under the name. An array is the author's lines: each starts on a new line. */
  statement?: string | string[];
  /** A second line in the statement, in the quiet text color. */
  quiet?: string;
  /** What carries on from the statement, usually paragraphs. */
  children?: React.ReactNode;
  id?: string;
  /** `stacked` puts the name over the statement. `beside` puts the name in the first 3 of 12 columns from md, sticking under the header as the page scrolls, and the statement in the other 9; on a phone it stacks. `centered` centers everything. Default `stacked`. */
  layout?: 'stacked' | 'beside' | 'centered';
  /** `pill` sets the name in a small outlined label. It is still the heading. Default `plain`. */
  nameStyle?: 'plain' | 'pill';
  /** `rise` lifts each line of an array statement in once, when it comes into view. Off for a reader who asks for reduced motion. Default `none`. */
  titleMotion?: 'none' | 'rise';
}

// Full class names so Tailwind sees them
const roots = {
  stacked: 'flex max-w-measure-statement flex-col gap-large',
  beside: 'grid gap-large md:grid-cols-12 md:gap-xxlarge',
  centered: 'mx-auto flex max-w-measure-statement flex-col items-center gap-large text-center',
};
// The name sticks below the header (--os-header-offset, set by SiteHeader) plus 2rem
const stickyName = 'md:sticky md:top-[calc(var(--os-header-offset,0px)+2rem)]';

export default function SectionIntro({
  name,
  statement,
  quiet,
  children,
  id,
  layout = 'stacked',
  nameStyle = 'plain',
  titleMotion = 'none',
}: SectionIntroProps) {
  const beside = layout === 'beside';
  const heading = (
    <h2
      id={id ?? headingId(name)}
      className={`scroll-mt-giant text-body2 font-normal text-fg-secondary${beside ? ` ${stickyName}` : ''}`}
    >
      {nameStyle === 'pill' ? <Pill>{name}</Pill> : name}
    </h2>
  );
  const words = (statement || quiet) && (
    <p className="text-h4 text-fg-primary md:text-h3">
      {statement && <RiseLines lines={statement} motion={titleMotion} />}
      {quiet && <span className="block text-fg-secondary">{quiet}</span>}
    </p>
  );

  if (beside) {
    return (
      <div className={roots.beside}>
        <div className="md:col-span-3">{heading}</div>
        <div className="flex flex-col gap-large md:col-span-9">
          {words}
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={roots[layout]}>
      {heading}
      {words}
      {children}
    </div>
  );
}
