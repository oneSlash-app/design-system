/**
 * A transform on top of whatever position an element already has. It is an additive animation held still, so it joins a
 * `transform` (Tailwind v3) and a `translate` or `scale` (v4) that an app or a class set, and never replaces one.
 * A browser without additive animations shows no motion.
 */
export function layer(el) {
    var held = null;
    return {
        set: function (transform) {
            if (typeof KeyframeEffect === 'undefined' || !('composite' in KeyframeEffect.prototype))
                return;
            var frames = [{ transform: transform }, { transform: transform }];
            if (held) {
                held.effect.setKeyframes(frames);
                return;
            }
            held = el.animate(frames, { duration: 1, fill: 'both', composite: 'add' });
            held.pause();
        },
        clear: function () {
            held === null || held === void 0 ? void 0 : held.cancel();
            held = null;
        },
    };
}
