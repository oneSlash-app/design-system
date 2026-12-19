import { mover } from './mover';
/**
 * Rows that slide to their new places. Call `place` after each render with the rows in order: when the order changed, each
 * row starts from where it was last seen and settles where the render put it.
 */
export function flip(draw) {
    const rows = new Map();
    let order = null;
    return {
        rows,
        /** Returns whether the order changed, and the rows that are gone */
        place(entries) {
            const now = JSON.stringify(entries.map(([id]) => id));
            const changed = order !== null && now !== order;
            order = now;
            const gone = [];
            const shown = new Map(entries);
            rows.forEach((row, id) => {
                if (shown.get(id) === row.el)
                    return;
                row.y.stop();
                rows.delete(id);
                gone.push({ ...row, id });
            });
            entries.forEach(([id, el]) => {
                const top = el.getClientRects().length > 0 ? el.offsetTop : null;
                const row = rows.get(id);
                if (!row) {
                    rows.set(id, { el, top, y: mover((y) => draw(id, el, y)) });
                    return;
                }
                const was = row.top;
                row.top = top;
                if (!changed || was === null || top === null)
                    return;
                const { speed } = row.y;
                if (was !== top)
                    row.y.put(was + row.y.at - top);
                if (row.y.at !== 0 || row.y.moving)
                    row.y.go(0, 'settle', { velocity: speed });
            });
            return { changed, gone };
        },
        stop() {
            rows.forEach((row) => row.y.stop());
        },
    };
}
