// Width math for a pane resized from its start edge (SidePane). Pure, so it is tested without a page.
/** One arrow key press moves the edge this far */
export var KEY_STEP = 16;
export function clampWidth(width, min, max) {
    return Math.min(max, Math.max(min, width));
}
// The default maximum is 60% of the window, and the maximum is never under the minimum
export function paneLimits(minWidth, maxWidth, windowWidth) {
    var max = maxWidth !== null && maxWidth !== void 0 ? maxWidth : Math.round(windowWidth * 0.6);
    return { min: minWidth, max: Math.max(minWidth, max) };
}
// The edge is on the pane's start side: Left widens the pane, Right narrows it, Home and End go to
// the smallest and largest width. Any other key gives null.
export function keyWidth(key, width, min, max) {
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
export function dragWidth(startWidth, startX, x, min, max) {
    return clampWidth(startWidth + (startX - x), min, max);
}
