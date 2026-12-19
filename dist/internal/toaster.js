const DEFAULT_DURATION_MS = 5000;
const MAX_VISIBLE = 3;
// The longest delay setTimeout can hold; a longer one fires at once
const MAX_TIMEOUT_MS = 2 ** 31 - 1;
// Pure helpers. The state lists toasts newest first.
export function addToast(state, input, id) {
    const { type = 'default', message, secondMessage, duration } = typeof input === 'string' ? { message: input } : input;
    const wanted = duration !== undefined ? duration : type === 'error' ? null : DEFAULT_DURATION_MS;
    const item = { id, type, message, secondMessage, duration: wanted !== null && Number.isFinite(wanted) && wanted <= MAX_TIMEOUT_MS ? wanted : null };
    return [item, ...state];
}
export function removeToast(state, id) {
    return state.some((t) => t.id === id) ? state.filter((t) => t.id !== id) : state;
}
// The three oldest are shown, newest on top; the rest wait for room
export function visibleToasts(state) {
    return state.slice(-MAX_VISIBLE);
}
export function pauseReducer(state, event) {
    switch (event) {
        case 'pointerEnter': return { ...state, hovered: true };
        case 'pointerLeave': return { ...state, hovered: false };
        case 'focus': return { ...state, focused: true };
        case 'blur': return { ...state, focused: false };
        case 'hold': return { ...state, held: true };
        case 'letGo': return { ...state, held: false };
    }
}
export const isPaused = ({ hovered, focused, held }) => hovered || focused || !!held;
// What a screen reader hears for a toast: the message, then the second line as its own sentence
export function announcementText(item) {
    if (!item.secondMessage)
        return item.message;
    return /[.!?…]$/.test(item.message.trim()) ? `${item.message} ${item.secondMessage}` : `${item.message}. ${item.secondMessage}`;
}
// Errors interrupt; everything else waits for a pause
export const liveRegionFor = (type) => (type === 'error' ? 'assertive' : 'polite');
