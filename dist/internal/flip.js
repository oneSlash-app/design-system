var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import { mover } from './mover';
/**
 * Rows that slide to their new places. Call `place` after each render with the rows in order: when the order changed, each
 * row starts from where it was last seen and settles where the render put it.
 */
export function flip(draw) {
    var rows = new Map();
    var order = null;
    return {
        rows: rows,
        /** Returns whether the order changed, and the rows that are gone */
        place: function (entries) {
            var now = JSON.stringify(entries.map(function (_a) {
                var id = _a[0];
                return id;
            }));
            var changed = order !== null && now !== order;
            order = now;
            var gone = [];
            rows.forEach(function (row, id) {
                if (entries.some(function (_a) {
                    var other = _a[0], el = _a[1];
                    return other === id && el === row.el;
                }))
                    return;
                row.y.stop();
                rows.delete(id);
                gone.push(__assign(__assign({}, row), { id: id }));
            });
            entries.forEach(function (_a) {
                var id = _a[0], el = _a[1];
                var top = el.getClientRects().length > 0 ? el.offsetTop : null;
                var row = rows.get(id);
                if (!row) {
                    rows.set(id, { el: el, top: top, y: mover(function (y) { return draw(id, el, y); }) });
                    return;
                }
                var was = row.top;
                row.top = top;
                if (!changed || was === null || top === null)
                    return;
                var speed = row.y.speed;
                if (was !== top)
                    row.y.put(was + row.y.at - top);
                if (row.y.at !== 0 || row.y.moving)
                    row.y.go(0, 'settle', { velocity: speed });
            });
            return { changed: changed, gone: gone };
        },
        stop: function () {
            rows.forEach(function (row) { return row.y.stop(); });
        },
    };
}
