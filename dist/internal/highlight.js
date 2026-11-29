// SearchDialog's pure helper, kept out of the public API (index.ts and the package exports do not reach internal/)
var escape = function (word) { return word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
// Splits `text` on the words of `query` (split on white space), ignoring case. Every regex character in a word is
// taken literally, so 'c++ (beta)' marks 'c++' and '(beta)'. Longer words are tried first, so 'plan' and 'planning'
// mark all of 'planning'. Empty parts are left out.
export function highlightParts(text, query) {
    var words = query.trim().split(/\s+/).filter(Boolean);
    if (!text)
        return [];
    if (words.length === 0)
        return [{ text: text, match: false }];
    var pattern = new RegExp("(".concat(words.sort(function (a, b) { return b.length - a.length; }).map(escape).join('|'), ")"), 'gi');
    // With one capture group, split puts each match at an odd index
    return text
        .split(pattern)
        .map(function (part, i) { return ({ text: part, match: i % 2 === 1 }); })
        .filter(function (part) { return part.text !== ''; });
}
