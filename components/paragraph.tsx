import React from 'react';

interface ParagraphProps {
  children: React.ReactNode;
  /** The text color. Default 'primary'. 'inherit' sets no color class, so the parent's color applies, as inside a quote. The parent's color must then be readable on its background. */
  tone?: 'primary' | 'secondary' | 'inherit';
  size?: 'body1' | 'body2' | 'caption';
  /** How wide a line may run, so a paragraph stays readable. `none` leaves it to the parent. */
  measure?: 'narrow' | 'lede' | 'body' | 'wide' | 'none';
  /** Set in the mono face, for labels, numbers and dates. */
  mono?: boolean;
  className?: string;
  /** On the `<p>`, so a field can point at this line with `aria-describedby` */
  id?: string;
  /**
   * Makes the line a polite live region, for progress text that changes. Default none. A screen reader announces a
   * live region most reliably when it is on the page before its text changes, so draw the line first and then
   * change its text.
   */
  role?: 'status';
}

const tones = { primary: 'text-fg-primary', secondary: 'text-fg-secondary', inherit: '' };
const sizes = { body1: 'text-body1', body2: 'text-body2', caption: 'text-caption' };
const measures = {
  narrow: 'max-w-measure-narrow',
  lede: 'max-w-measure-lede',
  body: 'max-w-measure-body',
  wide: 'max-w-measure-wide',
  none: '',
};

// The ref lands on the <p>, so a screen can scroll to the line.
const Paragraph = React.forwardRef<HTMLParagraphElement, ParagraphProps>(function Paragraph({
  children,
  tone = 'primary',
  size = 'body1',
  measure = 'body',
  mono = false,
  className = '',
  id,
  role,
}, ref) {
  return (
    <p ref={ref} id={id} role={role} className={`${sizes[size]} ${tones[tone]} ${measures[measure]} ${mono ? 'font-mono' : ''} ${className}`}>
      {children}
    </p>
  );
});

export default Paragraph;
