/** Past this many lines on either side nothing is matched, so the work stays small */
export var MAX_DIFF_LINES = 2000;
// One trailing newline ends the last line and adds none. Windows line ends count as one
var split = function (text) { return (text === '' ? [] : text.replace(/\r?\n$/, '').split(/\r?\n/)); };
/**
 * Walks two lists in order by longest common subsequence and reports each item once, by index: `same` for a
 * match, `removed` for an item only in `a`, `added` for an item only in `b`. When both are possible the
 * removal comes first. Both diffs use it, so they break ties the same way.
 */
function walk(a, b, same, removed, added) {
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
            same(i++, j++);
        }
        else if (i < a.length && (j === b.length || lcs[i + 1][j] >= lcs[i][j + 1])) {
            removed(i++);
        }
        else {
            added(j++);
        }
    }
}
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
    walk(a, b, function (i, j) { return out.push({ kind: 'same', text: a[i], oldNumber: i + 1, newNumber: j + 1 }); }, function (i) { return out.push({ kind: 'removed', text: a[i], oldNumber: i + 1 }); }, function (j) { return out.push({ kind: 'added', text: b[j], newNumber: j + 1 }); });
    return out;
}
/**
 * Past this many tokens on either side nothing is matched, so the work stays small. The unit is tokens, not words:
 * each word and each run of white space between two words is one token, so 2,000 tokens is about 1,000 words.
 */
export var MAX_DIFF_WORDS = 2000;
// Spaces are tokens, so the pieces join back to the text. A text with no token gives none.
var tokens = function (text) { return text.split(/(\s+)/).filter(function (token) { return token !== ''; }); };
/**
 * A word-based diff by longest common subsequence. The texts are split at white space and the spaces are
 * tokens of their own, so joining the same and removed words gives `before` and joining the same and added
 * words gives `after`. Neighbours of one kind are joined, and a removed run comes before the added run that
 * replaces it. Past 2,000 tokens on either side all of `before` is removed and all of `after` is added
 * (`tooLongToDiff` says when). A text with no white space, such as Chinese or Japanese, is one token, so any
 * change to it removes the whole text and adds the whole new one.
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
    // Between two matches the removed and the added tokens are gathered, then the removed ones go first
    var removed = '';
    var added = '';
    var flush = function () {
        push('removed', removed);
        push('added', added);
        removed = '';
        added = '';
    };
    walk(a, b, function (i) {
        flush();
        push('same', a[i]);
    }, function (i) {
        removed += a[i];
    }, function (j) {
        added += b[j];
    });
    flush();
    return out;
}
/**
 * Whether `diffWords(before, after)` would give up and mark all of `before` removed and all of `after` added:
 * true when either text has more than 2,000 tokens (words and the runs of white space between them, about
 * 1,000 words). Show the new text plain then.
 */
export function tooLongToDiff(before, after) {
    return tokens(before).length > MAX_DIFF_WORDS || tokens(after).length > MAX_DIFF_WORDS;
}
