import { runSpring } from './spring';
/** One moving thing: where it is and how fast it goes. It is put somewhere by a hand, or sent there on a spring. */
export function mover(draw) {
    var run = null;
    var m = {
        at: 0,
        speed: 0,
        moving: false,
        stop: function () {
            run === null || run === void 0 ? void 0 : run.stop();
            run = null;
            m.moving = false;
        },
        put: function (at) {
            m.stop();
            m.speed = 0;
            m.at = at;
            draw(at);
        },
        go: function (to, spring, _a) {
            var _b = _a === void 0 ? {} : _a, _c = _b.velocity, velocity = _c === void 0 ? m.speed : _c, _d = _b.past, past = _d === void 0 ? false : _d, precision = _b.precision, onEnd = _b.onEnd;
            m.stop();
            var way = Math.sign(to - m.at);
            var done = false;
            var end = function () {
                if (done)
                    return;
                done = true;
                m.stop();
                m.speed = 0;
                onEnd === null || onEnd === void 0 ? void 0 : onEnd();
            };
            m.moving = true;
            var next = runSpring({
                from: [m.at],
                velocity: [velocity],
                to: [to],
                spring: spring,
                precision: precision,
                onFrame: function (_a, _b) {
                    var at = _a[0];
                    var speed = _b[0];
                    var there = past && way !== 0 && (at - to) * way >= 0;
                    m.at = there ? to : at;
                    m.speed = speed;
                    draw(m.at);
                    if (there)
                        end();
                },
                onEnd: end,
            });
            // Under reduced motion it has ended by now
            if (!done)
                run = next;
        },
    };
    return m;
}
