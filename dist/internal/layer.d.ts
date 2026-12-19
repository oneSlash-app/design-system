/**
 * A transform on top of whatever position an element already has. It is an additive animation held still, so it joins a
 * `transform` (Tailwind v3) and a `translate` or `scale` (v4) that an app or a class set, and never replaces one.
 * A browser without additive animations shows no motion.
 */
export declare function layer(el: HTMLElement): {
    set(transform: string): void;
    clear(): void;
};
