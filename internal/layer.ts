/**
 * A transform on top of whatever position an element already has. It is an additive animation held still, so it joins a
 * `transform` (Tailwind v3) and a `translate` or `scale` (v4) that an app or a class set, and never replaces one.
 * A browser without additive animations shows no motion.
 */
export function layer(el: HTMLElement) {
  let held: Animation | null = null;
  return {
    set(transform: string) {
      if (typeof KeyframeEffect === 'undefined' || !('composite' in KeyframeEffect.prototype)) return;
      const frames = [{ transform }, { transform }];
      if (held) {
        (held.effect as KeyframeEffect).setKeyframes(frames);
        return;
      }
      held = el.animate(frames, { duration: 1, fill: 'both', composite: 'add' });
      held.pause();
    },
    clear() {
      held?.cancel();
      held = null;
    },
  };
}
