import { type SpringName } from './spring';
interface Go {
    /** Per second. Default the speed it has. */
    velocity?: number;
    /** End as soon as it reaches its stop, for a thing that leaves */
    past?: boolean;
    /** How near its stop it counts as there. Default 0.3, for pixels. */
    precision?: number;
    onEnd?: () => void;
}
export interface Mover {
    at: number;
    speed: number;
    moving: boolean;
    stop(): void;
    /** In the hand: there at once, and at rest */
    put(at: number): void;
    go(to: number, spring: SpringName, how?: Go): void;
}
/** One moving thing: where it is and how fast it goes. It is put somewhere by a hand, or sent there on a spring. */
export declare function mover(draw: (at: number) => void): Mover;
export {};
