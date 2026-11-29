import React from 'react';

type Width = 'full' | 'large' | 'medium' | 'small';

interface SkeletonProps {
  /** The shape of what will load. `text` is one body line (`lines` stacks several), `block` a card or a row, `circle` an avatar. */
  variant?: 'text' | 'block' | 'circle';
  /** `full` is 100%, `large` 75%, `medium` 50%, `small` 25%. A `circle` ignores it. */
  width?: Width;
  /** For `text`: how many lines. The last one is shorter. */
  lines?: number;
  /** For `block`: 24px, 48px or 120px. */
  height?: 'small' | 'medium' | 'large';
  /** Names the loading for a screen reader, e.g. "Loading invoices", in a visually hidden `role="status"`. Without it the skeleton is silent. */
  label?: string;
}

const widthClasses: Record<Width, string> = { full: 'w-full', large: 'w-3/4', medium: 'w-1/2', small: 'w-1/4' };
const shorter: Record<Width, Width> = { full: 'large', large: 'medium', medium: 'small', small: 'small' };
const heightClasses = { small: 'h-6', medium: 'h-12', large: 'h-[120px]' };
const base = 'bg-fg-primary/10 animate-pulse motion-reduce:animate-none';

// A body line is 24px tall: each bar sits in a 24px slot so the text that replaces it does not move the page
const TextLine = ({ width }: { width: Width }) => (
  <div className="flex h-6 items-center">
    <div className={`${widthClasses[width]} h-4 rounded-control ${base}`} />
  </div>
);

/**
 * A still block in the shape of what will load, so a table or a tile keeps its size while it loads.
 * It is hidden from the accessibility tree; give it a `label` once per region so the loading is announced once.
 * The slow pulse stops under reduced motion. A status region announces most reliably when it stays mounted and its text changes.
 */
export default function Skeleton({ variant = 'text', width = 'full', lines = 1, height = 'medium', label }: SkeletonProps) {
  let shape: React.ReactNode;
  if (variant === 'circle') {
    shape = <div aria-hidden="true" className={`h-7 w-7 shrink-0 rounded-full ${base}`} />;
  } else if (variant === 'block') {
    shape = <div aria-hidden="true" className={`${widthClasses[width]} ${heightClasses[height]} rounded-container ${base}`} />;
  } else if (lines > 1) {
    shape = (
      <div aria-hidden="true" className="flex flex-col w-full">
        {Array.from({ length: lines }, (_, i) => (
          <TextLine key={i} width={i === lines - 1 ? shorter[width] : width} />
        ))}
      </div>
    );
  } else {
    shape = <div aria-hidden="true" className="w-full"><TextLine width={width} /></div>;
  }
  if (!label) return <>{shape}</>;
  return (
    <>
      {shape}
      <span role="status" className="sr-only">{label}</span>
    </>
  );
}
