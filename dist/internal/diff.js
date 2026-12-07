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
/** Past this many tokens (words and the spaces between them) on either side nothing is matched, so the work stays small */
export var MAX_DIFF_WORDS = 2000;
// Spaces are tokens, so the pieces join back to the text. A text with no token gives none.
var tokens = function (text) { return text.split(/(\s+)/).filter(function (token) { return token !== ''; }); };
/**
 * A word-based diff by longest common subsequence. The texts are split at white space and the spaces are
 * tokens of their own, so joining the same and removed words gives `before` and joining the same and added
 * words gives `after`. Neighbours of one kind are joined, and a removed run comes before the added run that
 * replaces it. Past 2,000 tokens on either side all of `before` is removed and all of `after` is added.
 */
export function diffWords(before, after) {
    var a = tokens(before);
    var b = tokens(after);
    var out = [];
    var push = function (kind, text) {
        if (text === '')
            return;
        var last = out[out.length - 1];
        if (last && last.kind === kind)
            last.text += text;
        else
            out.push({ kind: kind, text: text });
    };
    if (a.length > MAX_DIFF_WORDS || b.length > MAX_DIFF_WORDS) {
        push('removed', a.join(''));
        push('added', b.join(''));
        return out;
    }
    // lcs[i][j]: the longest common run of a[i..] and b[j..]
    var lcs = Array.from({ length: a.length + 1 }, function () { return new Array(b.length + 1).fill(0); });
    for (var i_2 = a.length - 1; i_2 >= 0; i_2--) {
        for (var j_2 = b.length - 1; j_2 >= 0; j_2--) {
            lcs[i_2][j_2] = a[i_2] === b[j_2] ? lcs[i_2 + 1][j_2 + 1] + 1 : Math.max(lcs[i_2 + 1][j_2], lcs[i_2][j_2 + 1]);
        }
    }
    // Between two matches the removed and the added tokens are gathered, then the removed ones go first
    var removed = '';
    var added = '';
    var flush = function () {
        push('removed', removed);
        push('added', added);
        removed = '';
        added = '';
    };
    var i = 0;
    var j = 0;
    while (i < a.length || j < b.length) {
        if (i < a.length && j < b.length && a[i] === b[j]) {
            flush();
            push('same', a[i]);
            i++;
            j++;
        }
        else if (i < a.length && (j === b.length || lcs[i + 1][j] >= lcs[i][j + 1])) {
            removed += a[i++];
        }
        else {
            added += b[j++];
        }
    }
    flush();
    return out;
}
