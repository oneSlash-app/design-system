// The markdown subset a message needs: headings, lists one level deep, fenced code, rules, bold,
// italic, inline code and safe links. Everything else reads as text. One pass over the lines, then a
// hand-written scanner per block whose lookups are tables built once, so no input makes it backtrack.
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
/**
 * Only `http:`, `https:` and `mailto:` links, with the scheme in lower case. Anything else gives null:
 * `javascript:`, `data:`, `vbscript:`, relative paths, and any URL with a space or a control character
 * in it (which a browser would strip before it reads the scheme). Entities are never decoded.
 */
export function safeHref(href) {
    var url = href.trim();
    for (var i = 0; i < url.length; i += 1) {
        var code = url.charCodeAt(i);
        if (code <= 0x20 || code === 0x7f)
            return null;
    }
    var head = url.slice(0, 8).toLowerCase();
    if (head.startsWith('https://'))
        return "https://".concat(url.slice(8));
    if (head.startsWith('http://'))
        return "http://".concat(url.slice(7));
    if (head.startsWith('mailto:') && url.length > 7)
        return "mailto:".concat(url.slice(7));
    return null;
}
// ---- Inline ----
// A link's destination: the URL, with an optional title after it ("t", 't' or (t)) dropped
function linkHref(dest) {
    var text = dest.trim();
    var w = 0;
    while (w < text.length && !isSpace(text[w]))
        w += 1;
    var title = text.slice(w).trim();
    if (title) {
        var open_1 = title[0];
        var close_1 = open_1 === '(' ? ')' : open_1;
        if (title.length < 2 || (open_1 !== '"' && open_1 !== "'" && open_1 !== '(') || title[title.length - 1] !== close_1)
            return null;
    }
    return safeHref(text.slice(0, w));
}
// Deeper than this, the rest of a span reads as text, so no input can nest without end.
var MAX_DEPTH = 8;
var PUNCTUATION = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
var isSpace = function (ch) { return ch === ' ' || ch === '\t' || ch === '\n'; };
var isAlnum = function (ch) {
    var c = ch.charCodeAt(0);
    return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c > 127;
};
var STRONG = 0;
var EM_STAR = 1;
var EM_UNDERSCORE = 2;
function parseInline(s) {
    var _a;
    var n = s.length;
    if (n === 0)
        return [];
    // A backslash before punctuation makes it a plain character
    var esc = new Uint8Array(n);
    for (var i = 0; i < n; i += 1) {
        if (s[i] === '\\' && i + 1 < n && PUNCTUATION.includes(s[i + 1])) {
            esc[i + 1] = 1;
            i += 1;
        }
    }
    // Code spans: a run of backticks pairs with the next run of the same length
    var codeClose = new Int32Array(n).fill(-1);
    var runLength = new Int32Array(n);
    var isCode = new Uint8Array(n);
    var starts = [];
    for (var i = 0; i < n;) {
        if (s[i] === '`' && !esc[i]) {
            var j = i;
            while (j < n && s[j] === '`')
                j += 1;
            starts.push(i);
            runLength[i] = j - i;
            i = j;
        }
        else
            i += 1;
    }
    var nextSame = new Int32Array(starts.length);
    var last = new Map();
    for (var r = starts.length - 1; r >= 0; r -= 1) {
        var len = runLength[starts[r]];
        nextSame[r] = (_a = last.get(len)) !== null && _a !== void 0 ? _a : -1;
        last.set(len, r);
    }
    for (var r = 0; r < starts.length;) {
        var m = nextSame[r];
        if (m < 0) {
            r += 1;
            continue;
        }
        var open_2 = starts[r];
        var close_2 = starts[m];
        codeClose[open_2] = close_2;
        isCode.fill(1, open_2, close_2 + runLength[close_2]);
        r = m + 1;
    }
    // Brackets and parentheses outside code, matched with a stack
    var bracketClose = new Int32Array(n).fill(-1);
    var parenClose = new Int32Array(n).fill(-1);
    var brackets = [];
    var parens = [];
    for (var i = 0; i < n; i += 1) {
        if (isCode[i] || esc[i])
            continue;
        var ch = s[i];
        if (ch === '[')
            brackets.push(i);
        else if (ch === ']') {
            var o = brackets.pop();
            if (o !== undefined)
                bracketClose[o] = i;
        }
        else if (ch === '(')
            parens.push(i);
        else if (ch === ')') {
            var o = parens.pop();
            if (o !== undefined)
                parenClose[o] = i;
        }
    }
    // A link's URL is never read for emphasis (a star in a path stays in the path)
    var cover = new Int32Array(n + 1);
    for (var o = 0; o < n; o += 1) {
        var c = bracketClose[o];
        if (c < 0 || s[c + 1] !== '(' || parenClose[c + 1] < 0)
            continue;
        cover[c + 2] += 1;
        cover[parenClose[c + 1]] -= 1;
    }
    var isUrl = new Uint8Array(n);
    for (var i = 0, depth = 0; i < n; i += 1) {
        depth += cover[i];
        if (depth > 0)
            isUrl[i] = 1;
    }
    // Emphasis runs: '**' is strong, '*' and '_' are em. Each closer kind has a next-closer table.
    var runKind = new Int8Array(n).fill(-1);
    var canOpen = new Uint8Array(n);
    var nextClose = [new Int32Array(n + 1), new Int32Array(n + 1), new Int32Array(n + 1)];
    var canClose = new Uint8Array(n);
    for (var i = 0; i < n;) {
        var ch = s[i];
        if ((ch !== '*' && ch !== '_') || esc[i] || isCode[i] || isUrl[i]) {
            i += 1;
            continue;
        }
        var j = i;
        while (j < n && s[j] === ch && !esc[j] && !isUrl[j])
            j += 1;
        var len = j - i;
        var kind = ch === '*' ? (len === 1 ? EM_STAR : len === 2 ? STRONG : -1) : len === 1 ? EM_UNDERSCORE : -1;
        if (kind >= 0) {
            var before = i > 0 ? s[i - 1] : ' ';
            var after = j < n ? s[j] : ' ';
            runKind[i] = kind;
            canOpen[i] = !isSpace(after) && (kind !== EM_UNDERSCORE || !isAlnum(before)) ? 1 : 0;
            canClose[i] = !isSpace(before) && (kind !== EM_UNDERSCORE || !isAlnum(after)) ? 1 : 0;
        }
        i = j;
    }
    for (var _i = 0, nextClose_1 = nextClose; _i < nextClose_1.length; _i++) {
        var table = nextClose_1[_i];
        table[n] = -1;
    }
    for (var i = n - 1; i >= 0; i -= 1) {
        for (var k = 0; k < 3; k += 1)
            nextClose[k][i] = runKind[i] === k && canClose[i] ? i : nextClose[k][i + 1];
    }
    // Plain text of a range, with escapes resolved, for an image's alt text and spans past the depth limit
    var plainText = function (start, end) {
        var out = '';
        for (var i = start; i < end; i += 1) {
            if (s[i] === '\\' && i + 1 < end && esc[i + 1])
                i += 1;
            out += s[i];
        }
        return out;
    };
    var scan = function (start, end, depth, inLink) {
        var out = [];
        var buf = '';
        var push = function (node) {
            var prev = out[out.length - 1];
            if (node.type === 'text' && prev && prev.type === 'text')
                prev.text += node.text;
            else
                out.push(node);
        };
        var flush = function () {
            if (buf)
                push({ type: 'text', text: buf });
            buf = '';
        };
        var i = start;
        while (i < end) {
            var ch = s[i];
            if (ch === '\\' && i + 1 < end && esc[i + 1]) {
                buf += s[i + 1];
                i += 2;
                continue;
            }
            if (ch === '`' && !esc[i] && runLength[i] > 0) {
                var len = runLength[i];
                var close_3 = codeClose[i];
                if (close_3 >= 0 && close_3 + len <= end) {
                    var code = s.slice(i + len, close_3);
                    if (code.length > 1 && code[0] === ' ' && code[code.length - 1] === ' ' && code.trim() !== '')
                        code = code.slice(1, -1);
                    flush();
                    push({ type: 'code', text: code });
                    i = close_3 + len;
                }
                else {
                    buf += s.slice(i, i + len);
                    i += len;
                }
                continue;
            }
            // A link, or an image (`![alt](src)`), which reads as its alt text. Both are found at their first character.
            var image = ch === '!' && !esc[i] && i + 1 < end && s[i + 1] === '[';
            if ((ch === '[' || image) && !esc[i] && !isCode[i]) {
                var o = image ? i + 1 : i;
                var c = bracketClose[o];
                var p = c >= 0 && c + 1 < end && s[c + 1] === '(' ? parenClose[c + 1] : -1;
                if (p >= 0 && p < end) {
                    if (image)
                        buf += plainText(o + 1, c);
                    else {
                        var href = inLink ? null : linkHref(plainText(c + 2, p));
                        var children = depth + 1 < MAX_DEPTH ? scan(o + 1, c, depth + 1, true) : [{ type: 'text', text: plainText(o + 1, c) }];
                        flush();
                        if (href)
                            push({ type: 'link', href: href, children: children.length ? children : [{ type: 'text', text: href }] });
                        // Not safe, or a link inside a link: its text, and no link
                        else
                            children.forEach(push);
                    }
                    i = p + 1;
                    continue;
                }
            }
            var kind = runKind[i];
            if (kind >= 0) {
                var len = kind === STRONG ? 2 : 1;
                var j = canOpen[i] ? nextClose[kind][i + len] : -1;
                if (j > i + len && j + len <= end && depth + 1 < MAX_DEPTH) {
                    flush();
                    push({ type: kind === STRONG ? 'strong' : 'em', children: scan(i + len, j, depth + 1, inLink) });
                    i = j + len;
                }
                else {
                    buf += s.slice(i, i + len);
                    i += len;
                }
                continue;
            }
            buf += ch;
            i += 1;
        }
        flush();
        return out;
    };
    return scan(0, n, 0, false);
}
// ---- Blocks ----
// Columns of leading space (a tab is 4) and where the text starts
function indentOf(line) {
    var indent = 0;
    var at = 0;
    while (at < line.length && (line[at] === ' ' || line[at] === '\t')) {
        indent += line[at] === '\t' ? 4 : 1;
        at += 1;
    }
    return { indent: indent, at: at };
}
// Drops block quote markers ('> '), so a quote reads as its text
function stripQuote(line) {
    var i = 0;
    var quoted = false;
    for (;;) {
        var j = i;
        var spaces = 0;
        while (j < line.length && line[j] === ' ' && spaces < 3) {
            j += 1;
            spaces += 1;
        }
        if (line[j] !== '>')
            break;
        quoted = true;
        i = j + 1;
        if (line[i] === ' ')
            i += 1;
    }
    return { line: quoted ? line.slice(i) : line, quoted: quoted };
}
function isRule(line) {
    var _a = indentOf(line), indent = _a.indent, at = _a.at;
    if (indent > 3)
        return false;
    var mark = line[at];
    if (mark !== '-' && mark !== '*' && mark !== '_')
        return false;
    var count = 0;
    for (var i = at; i < line.length; i += 1) {
        if (line[i] === mark)
            count += 1;
        else if (line[i] !== ' ' && line[i] !== '\t')
            return false;
    }
    return count >= 3;
}
function headingOf(line) {
    var _a = indentOf(line), indent = _a.indent, at = _a.at;
    if (indent > 3 || line[at] !== '#')
        return null;
    var j = at;
    while (j < line.length && line[j] === '#')
        j += 1;
    var hashes = j - at;
    if (hashes > 6 || (line[j] !== ' ' && line[j] !== '\t'))
        return null;
    var text = line.slice(j).trim();
    // A closing run of '#' goes, when a space sets it off
    var k = text.length;
    while (k > 0 && text[k - 1] === '#')
        k -= 1;
    if (k < text.length && (k === 0 || text[k - 1] === ' ' || text[k - 1] === '\t'))
        text = text.slice(0, k).trim();
    if (!text)
        return null;
    return { depth: Math.min(hashes, 3), text: text };
}
function fenceOf(line) {
    var _a = indentOf(line), indent = _a.indent, at = _a.at;
    var mark = line[at];
    if (mark !== '`' && mark !== '~')
        return null;
    var j = at;
    while (j < line.length && line[j] === mark)
        j += 1;
    if (j - at < 3)
        return null;
    var info = line.slice(j).trim();
    if (mark === '`' && info.includes('`'))
        return null;
    var word = info.split(/\s/, 1)[0];
    return word ? { mark: mark, length: j - at, indent: indent, language: word } : { mark: mark, length: j - at, indent: indent };
}
function closesFence(line, fence) {
    var at = indentOf(line).at;
    var j = at;
    while (j < line.length && line[j] === fence.mark)
        j += 1;
    return j - at >= fence.length && line.slice(j).trim() === '';
}
function itemOf(line) {
    var _a = indentOf(line), indent = _a.indent, at = _a.at;
    var ch = line[at];
    var j = at;
    var ordered = false;
    if (ch === '-' || ch === '*' || ch === '+')
        j += 1;
    else {
        while (j < line.length && j - at < 9 && line[j] >= '0' && line[j] <= '9')
            j += 1;
        if (j === at || (line[j] !== '.' && line[j] !== ')'))
            return null;
        j += 1;
        ordered = true;
    }
    if (line[j] !== ' ' && line[j] !== '\t')
        return null;
    var text = line.slice(j).trim();
    return text ? { indent: indent, ordered: ordered, text: text } : null;
}
function isTableDelimiter(line) {
    if (line === undefined || !line.includes('|') || !line.includes('-'))
        return false;
    for (var i = 0; i < line.length; i += 1) {
        if ('|-: \t'.indexOf(line[i]) < 0)
            return false;
    }
    return true;
}
var paragraph = function (lines) {
    var children = parseInline(lines.join(' '));
    return children.length ? { type: 'paragraph', children: children } : null;
};
function flushItemLines(item) {
    if (item.lines) {
        var p = paragraph(item.lines);
        if (p)
            item.blocks.push(p);
        item.lines = null;
    }
}
function flushNested(item) {
    if (item.nested) {
        var _a = item.nested, ordered = _a.ordered, items = _a.items;
        item.blocks.push({ type: 'list', ordered: ordered, items: items.map(function (lines) { return [paragraph(lines)].filter(Boolean); }) });
        item.nested = null;
    }
}
function flushItem(item) {
    flushItemLines(item);
    flushNested(item);
}
export function parseMarkdown(text) {
    var _a;
    var lines = text.split(/\r\n|\r|\n/);
    var blocks = [];
    var para = null;
    var list = null;
    var fence = null;
    var closePara = function () {
        if (para) {
            var p = paragraph(para);
            if (p)
                blocks.push(p);
            para = null;
        }
    };
    var closeList = function () {
        if (list) {
            list.items.forEach(flushItem);
            blocks.push({ type: 'list', ordered: list.ordered, items: list.items.map(function (item) { return item.blocks; }) });
            list = null;
        }
    };
    var closeFence = function (unclosed) {
        if (unclosed === void 0) { unclosed = false; }
        if (fence) {
            // A fence still open at the end (a reply that is streaming) does not grow a blank last line
            if (unclosed && fence.lines.at(-1) === '')
                fence.lines.pop();
            var block = fence.language
                ? { type: 'code', language: fence.language, code: fence.lines.join('\n') }
                : { type: 'code', code: fence.lines.join('\n') };
            fence.into.push(block);
            fence = null;
        }
    };
    var newItem = function (itemText) { return ({ blocks: [], lines: [itemText], nested: null }); };
    for (var index = 0; index < lines.length; index += 1) {
        var raw = lines[index];
        if (fence) {
            var line_1 = fence.quoted ? stripQuote(raw).line : raw;
            if (closesFence(line_1, fence)) {
                closeFence();
                continue;
            }
            // Up to the fence's own indent comes off each line
            var k = 0;
            while (k < fence.indent && line_1[k] === ' ')
                k += 1;
            fence.lines.push(line_1.slice(k));
            continue;
        }
        var _b = stripQuote(raw), line = _b.line, quoted = _b.quoted;
        if (line.trim() === '') {
            closePara();
            if (list) {
                list.blank = true;
                flushItemLines(list.items[list.items.length - 1]);
            }
            continue;
        }
        var indent = indentOf(line).indent;
        var opened = fenceOf(line);
        if (opened) {
            var into = blocks;
            var current = list;
            if (current && indent >= current.indent + 2) {
                var item = current.items[current.items.length - 1];
                flushItem(item);
                into = item.blocks;
                current.blank = false;
            }
            else {
                closePara();
                closeList();
            }
            fence = __assign(__assign({}, opened), { lines: [], quoted: quoted, into: into });
            continue;
        }
        if (list) {
            var current = list;
            var item = current.items[current.items.length - 1];
            var marker_1 = isRule(line) ? null : itemOf(line);
            if (marker_1 && marker_1.indent >= current.indent + 2) {
                // One level of nesting; anything deeper joins that level
                flushItemLines(item);
                if (item.nested && item.nested.ordered !== marker_1.ordered)
                    flushNested(item);
                if (!item.nested)
                    item.nested = { ordered: marker_1.ordered, indent: marker_1.indent, items: [] };
                item.nested.items.push([marker_1.text]);
                current.blank = false;
                continue;
            }
            if (marker_1 && marker_1.ordered === current.ordered) {
                flushItem(item);
                current.items.push(newItem(marker_1.text));
                current.blank = false;
                continue;
            }
            var startsBlock = isRule(line) || marker_1 || headingOf(line) || (line.includes('|') && isTableDelimiter(lines[index + 1]));
            if (!startsBlock && (!current.blank || indent >= current.indent + 2)) {
                var nested = item.nested;
                if (nested && (!current.blank || indent >= nested.indent + 2)) {
                    nested.items[nested.items.length - 1].push(line.trim());
                }
                else {
                    flushNested(item);
                    if (!item.lines)
                        item.lines = [];
                    item.lines.push(line.trim());
                }
                current.blank = false;
                continue;
            }
            closeList();
        }
        var heading = headingOf(line);
        if (heading) {
            closePara();
            blocks.push({ type: 'heading', depth: heading.depth, children: parseInline(heading.text) });
            continue;
        }
        if (isRule(line)) {
            closePara();
            blocks.push({ type: 'rule' });
            continue;
        }
        if (line.includes('|') && isTableDelimiter(stripQuote((_a = lines[index + 1]) !== null && _a !== void 0 ? _a : '').line)) {
            closePara();
            var rows = [line.trim()];
            while (index + 1 < lines.length) {
                var next = stripQuote(lines[index + 1]).line;
                if (next.trim() === '' || !next.includes('|'))
                    break;
                rows.push(next.trim());
                index += 1;
            }
            blocks.push({ type: 'code', code: rows.join('\n'), table: true });
            continue;
        }
        var marker = indent <= 3 ? itemOf(line) : null;
        if (marker) {
            closePara();
            list = { ordered: marker.ordered, indent: marker.indent, items: [newItem(marker.text)], blank: false };
            continue;
        }
        if (!para)
            para = [];
        para.push(line.trim());
    }
    closeFence(true);
    closePara();
    closeList();
    return blocks;
}
