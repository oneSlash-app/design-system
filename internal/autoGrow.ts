// The auto-grow Textarea and Composer share: the text area fits its content, at least one line
// and at most maxRows, and scrolls past that. Kept out of the public API.

// The height to set (border-box) and whether the content needs to scroll
export function fitHeight({
  scrollHeight,
  lineHeight,
  paddingY,
  borderY,
  maxRows,
}: {
  scrollHeight: number;
  lineHeight: number;
  paddingY: number;
  borderY: number;
  maxRows: number;
}) {
  const maxContentHeight = lineHeight * maxRows + paddingY;
  // Fit the content, capped at maxRows, but at least 1 line
  const contentHeight = Math.max(Math.min(scrollHeight, maxContentHeight), lineHeight + paddingY);
  return { height: contentHeight + borderY, scroll: scrollHeight > maxContentHeight };
}

// Measures the text area and sets its height. Call it from an effect or an event, never at module scope.
export function fitToContent(textarea: HTMLTextAreaElement, maxRows: number) {
  textarea.style.height = 'auto'; // Reset height to calculate scrollHeight
  const style = getComputedStyle(textarea);
  // style.height is border-box, scrollHeight includes padding but not border
  const { height, scroll } = fitHeight({
    scrollHeight: textarea.scrollHeight,
    lineHeight: parseFloat(style.lineHeight),
    paddingY: parseFloat(style.paddingTop) + parseFloat(style.paddingBottom),
    borderY: parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth),
    maxRows,
  });
  textarea.style.height = `${height}px`;

  // Enable vertical scroll if content exceeds maxRows (hide scrollbar)
  textarea.style.overflowY = scroll ? 'scroll' : 'hidden';
  textarea.style.scrollbarWidth = 'none'; // Firefox
  (textarea.style as any).msOverflowStyle = 'none'; // IE/Edge
}
