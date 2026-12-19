import { runSpring, type SpringName } from './spring';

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
export function mover(draw: (at: number) => void): Mover {
  let run: { stop(): void } | null = null;
  const m: Mover = {
    at: 0,
    speed: 0,
    moving: false,
    stop() {
      run?.stop();
      run = null;
      m.moving = false;
    },
    put(at) {
      m.stop();
      m.speed = 0;
      m.at = at;
      draw(at);
    },
    go(to, spring, { velocity = m.speed, past = false, precision, onEnd } = {}) {
      m.stop();
      const way = Math.sign(to - m.at);
      let done = false;
      const end = () => {
        if (done) return;
        done = true;
        m.stop();
        m.speed = 0;
        onEnd?.();
      };
      m.moving = true;
      const next = runSpring({
        from: [m.at],
        velocity: [velocity],
        to: [to],
        spring,
        precision,
        onFrame: ([at], [speed]) => {
          const there = past && way !== 0 && (at - to) * way >= 0;
          m.at = there ? to : at;
          m.speed = speed;
          draw(m.at);
          if (there) end();
        },
        onEnd: end,
      });
      // Under reduced motion it has ended by now
      if (!done) run = next;
    },
  };
  return m;
}
