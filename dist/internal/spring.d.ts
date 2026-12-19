export declare const SPRINGS: {
    press: {
        stiffness: number;
        damping: number;
    };
    switch: {
        stiffness: number;
        damping: number;
    };
    settle: {
        stiffness: number;
        damping: number;
    };
    sheet: {
        stiffness: number;
        damping: number;
    };
    slide: {
        stiffness: number;
        damping: number;
    };
    zoom: {
        stiffness: number;
        damping: number;
    };
    open: {
        stiffness: number;
        damping: number;
    };
};
export type SpringName = keyof typeof SPRINGS;
/** Where a spring is, measured from its stop, and how fast it goes, `seconds` after it was let go. */
export declare function springAt(offset: number, velocity: number, name: SpringName, seconds: number): [number, number];
interface SpringRun {
    from: number[];
    /** Per second. Default at rest. */
    velocity?: number[];
    to: number[];
    spring: SpringName;
    /** How near its stop a value counts as there. Default 0.3, for pixels. */
    precision?: number;
    onFrame: (values: number[], velocities: number[]) => void;
    onEnd?: () => void;
}
/** Runs values to their stops from any place and speed. Under reduced motion they are there at once. */
export declare function runSpring({ from, velocity, to, spring, precision, onFrame, onEnd }: SpringRun): {
    stop(): void;
};
export {};
