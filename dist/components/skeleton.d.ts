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
/**
 * A still block in the shape of what will load, so a table or a tile keeps its size while it loads.
 * It is hidden from the accessibility tree; give it a `label` once per region so the loading is announced once.
 * The slow pulse stops under reduced motion. A status region announces most reliably when it stays mounted and its text changes.
 */
export default function Skeleton({ variant, width, lines, height, label }: SkeletonProps): React.JSX.Element;
export {};
