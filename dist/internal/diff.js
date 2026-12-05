/** Past this many lines on either side nothing is matched, so the work stays small */
export var MAX_DIFF_LINES = 2000;
// One trailing newline ends the last line and adds none. Windows line ends count as one
var split = function (text) { return (text === '' ? [] : text.replace(/\r?\n$/, '').split(/\r?\n/)); };
/**
 * A line-based diff by longest common subsequence. A removed line comes before the added line that replaces it.
 * A trailing newline adds no empty line, and `\r\n` and `\n` are the same line end.
 * Past 2,000 lines on either side every old line is removed and every new line is added.
 */
export function diffLines(before, after) {
    var a = split(before);
    var b = split(after);
    var out = [];
    if (a.length > MAX_DIFF_LINES || b.length > MAX_DIFF_LINES) {
        a.forEach(function (text, i) { return out.push({ kind: 'removed', text: text, oldNumber: i + 1 }); });
        b.forEach(function (text, i) { return out.push({ kind: 'added', text: text, newNumber: i + 1 }); });
        return out;
    }
    // lcs[i][j]: the longest common run of a[i..] and b[j..]
    var lcs = Array.from({ length: a.length + 1 }, function () { return new Array(b.length + 1).fill(0); });
    for (var i_1 = a.length - 1; i_1 >= 0; i_1--) {
        for (var j_1 = b.length - 1; j_1 >= 0; j_1--) {
            lcs[i_1][j_1] = a[i_1] === b[j_1] ? lcs[i_1 + 1][j_1 + 1] + 1 : Math.max(lcs[i_1 + 1][j_1], lcs[i_1][j_1 + 1]);
        }
    }
    var i = 0;
    var j = 0;
    while (i < a.length || j < b.length) {
        if (i < a.length && j < b.length && a[i] === b[j]) {
            out.push({ kind: 'same', text: a[i], oldNumber: i + 1, newNumber: j + 1 });
            i++;
            j++;
        }
        else if (i < a.length && (j === b.length || lcs[i + 1][j] >= lcs[i][j + 1])) {
            out.push({ kind: 'removed', text: a[i], oldNumber: i + 1 });
            i++;
        }
        else {
            out.push({ kind: 'added', text: b[j], newNumber: j + 1 });
            j++;
        }
    }
    return out;
}
