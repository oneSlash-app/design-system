// Class strings shared across components. Kept in a .tsx file so it compiles
// to dist/components/*.jsx, which consuming apps' Tailwind configs scan.
// Keyboard focus indicator for every interactive element. Uses the primary text
// color (black in light, near-white in dark): the accent yellow is 1.9:1 on the
// light background and too faint to see.
export var focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary';
export var focusRingDanger = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error-main';
// Motion is quick and snappy everywhere, and off for prefers-reduced-motion.
// Hover/selected/disabled changes: colors, opacity and transform
export var stateTransition = 'transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none';
// A picked tab or segment dips slightly. Other pressed parts use `pressable` in internal/press.ts.
export var pressFeedbackAny = 'active:scale-[0.97]';
// Overlays (Modal, Popover, Select menu) fade and scale in
export var overlayTransition = 'transition-[opacity,transform] duration-[var(--os-duration-fast)] ease-emphasized motion-reduce:transition-none';
export var overlayHidden = 'opacity-0 scale-[0.96]';
export var overlayVisible = 'opacity-100 scale-100';
// Popover, Select and PeoplePicker open on the `open` spring: in place in about a tenth of a second, with no bounce.
// `scale` is listed beside `transform` because Tailwind v4 moves `scale-*` by the `scale` property.
export var anchoredTransition = 'transition-[opacity,transform,scale] duration-[var(--os-spring-open-duration)] ease-[var(--os-spring-open)] motion-reduce:transition-none';
// A Popover grows from half its size, out of the point pressed
export var anchoredHidden = 'opacity-0 scale-[0.5]';
// A list as wide as its field grows in height only, so its words do not stretch sideways
export var listHidden = 'opacity-0 scale-y-[0.5]';
export var listVisible = 'opacity-100 scale-y-100';
// Small marks (checkbox tick, radio dot) pop in with a slight overshoot
export var popTransition = 'transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none';
// A box that files are held over swells a little, and settles back when they drop or leave. Its icon lifts.
// `scale` and `translate` are listed beside `transform` for Tailwind v4.
var settle = 'duration-[var(--os-spring-settle-duration)] ease-[var(--os-spring-settle)] motion-reduce:transition-none';
export var dropBox = function (over) { return "transition-[transform,scale] ".concat(settle).concat(over ? ' motion-safe:scale-[1.01]' : ''); };
export var dropIcon = function (over) { return "transition-[transform,translate] ".concat(settle).concat(over ? ' motion-safe:-translate-y-1' : ''); };
