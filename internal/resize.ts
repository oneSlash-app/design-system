// Width math for a pane resized from its start edge (SidePane). Pure, so it is tested without a page.

/** One arrow key press moves the edge this far */
export const KEY_STEP = 16;

export function clampWidth(width: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, width));
}

// The default maximum is 60% of the window, and the maximum is never under the minimum
export function paneLimits(minWidth: number, maxWidth: number | undefined, windowWidth: number): { min: number; max: number } {
  const max = maxWidth ?? Math.round(windowWidth * 0.6);
  return { min: minWidth, max: Math.max(minWidth, max) };
}

// The edge is on the pane's start side: Left widens the pane, Right narrows it, Home and End go to
// the smallest and largest width. Any other key gives null.
export function keyWidth(key: string, width: number, min: number, max: number): number | null {
  switch (key) {
    case 'ArrowLeft':
      return clampWidth(width + KEY_STEP, min, max);
    case 'ArrowRight':
      return clampWidth(width - KEY_STEP, min, max);
    case 'Home':
      return min;
    case 'End':
      return max;
    default:
      return null;
  }
}

// Dragging the edge left by some pixels widens the pane by as many
export function dragWidth(startWidth: number, startX: number, x: number, min: number, max: number): number {
  return clampWidth(startWidth + (startX - x), min, max);
}
