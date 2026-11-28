// The auto-grow Textarea and Composer share: the text area fits its content, at least one line
// and at most maxRows, and scrolls past that. Kept out of the public API.
// The height to set (border-box) and whether the content needs to scroll
export function fitHeight(_a) {
    var scrollHeight = _a.scrollHeight, lineHeight = _a.lineHeight, paddingY = _a.paddingY, borderY = _a.borderY, maxRows = _a.maxRows;
    var maxContentHeight = lineHeight * maxRows + paddingY;
    // Fit the content, capped at maxRows, but at least 1 line
    var contentHeight = Math.max(Math.min(scrollHeight, maxContentHeight), lineHeight + paddingY);
    return { height: contentHeight + borderY, scroll: scrollHeight > maxContentHeight };
}
// Measures the text area and sets its height. Call it from an effect or an event, never at module scope.
export function fitToContent(textarea, maxRows) {
    textarea.style.height = 'auto'; // Reset height to calculate scrollHeight
    var style = getComputedStyle(textarea);
    // style.height is border-box, scrollHeight includes padding but not border
    var _a = fitHeight({
        scrollHeight: textarea.scrollHeight,
        lineHeight: parseFloat(style.lineHeight),
        paddingY: parseFloat(style.paddingTop) + parseFloat(style.paddingBottom),
        borderY: parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth),
        maxRows: maxRows,
    }), height = _a.height, scroll = _a.scroll;
    textarea.style.height = "".concat(height, "px");
    // Enable vertical scroll if content exceeds maxRows (hide scrollbar)
    textarea.style.overflowY = scroll ? 'scroll' : 'hidden';
    textarea.style.scrollbarWidth = 'none'; // Firefox
    textarea.style.msOverflowStyle = 'none'; // IE/Edge
}
