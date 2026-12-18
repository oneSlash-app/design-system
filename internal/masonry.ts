// CardGrid's masonry math, kept out of the public API (index.ts and the package exports do not reach internal/)

// How many grid rows of `rowUnit` px, `rowGap` px apart, a card of `height` px takes: at least one
export function spanFor(height: number, rowUnit: number, rowGap: number): number {
  return Math.max(1, Math.ceil((height + rowGap) / (rowUnit + rowGap)));
}
