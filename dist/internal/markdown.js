// The markdown subset a message needs: headings, lists one level deep, fenced code, rules, bold,
// italic, inline code and safe links. Everything else reads as text. One pass over the lines, then a
// hand-written scanner per block whose lookups are tables built once, so no input makes it backtrack.
/**
 * Only `http:`, `https:` and `mailto:` links, with the scheme in lower case. Anything else gives null:
 * `javascript:`, `data:`, `vbscript:`, relative paths, and any URL with a space or a control character
 * in it (which a browser would strip before it reads the scheme). Entities are never decoded.
 */
export function safeHref(href) {
    const url = href.trim();
    for (let i = 0; i < url.length; i += 1) {
        const code = url.charCodeAt(i);
        if (code <= 0x20 || code === 0x7f)
            return null;
    }
    const head = url.slice(0, 8).toLowerCase();
    if (head.startsWith('https://'))
        return `https://${url.slice(8)}`;
    if (head.startsWith('http://'))
        return `http://${url.slice(7)}`;
    if (head.startsWith('mailto:') && url.length > 7)
        return `mailto:${url.slice(7)}`;
    return null;
}
// ---- Inline ----
// A link's destination: the URL, with an optional title after it ("t", 't' or (t)) dropped
function linkHref(dest) {
    const text = dest.trim();
    let w = 0;
    while (w < text.length && !isSpace(text[w]))
        w += 1;
    const title = text.slice(w).trim();
    if (title) {
        const open = title[0];
        const close = open === '(' ? ')' : open;
        if (title.length < 2 || (open !== '"' && open !== "'" && open !== '(') || title[title.length - 1] !== close)
            return null;
    }
    return safeHref(text.slice(0, w));
}
// Deeper than this, the rest of a span reads as text, so no input can nest without end.
const MAX_DEPTH = 8;
const PUNCTUATION = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
const isSpace = (ch) => ch === ' ' || ch === '\t' || ch === '\n';
const isAlnum = (ch) => {
    const c = ch.charCodeAt(0);
    return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c > 127;
};
const STRONG = 0;
const EM_STAR = 1;
const EM_UNDERSCORE = 2;
function parseInline(s) {
    const n = s.length;
    if (n === 0)
        return [];
    // A backslash before punctuation makes it a plain character
    const esc = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) {
        if (s[i] === '\\' && i + 1 < n && PUNCTUATION.includes(s[i + 1])) {
            esc[i + 1] = 1;
            i += 1;
        }
    }
    // Code spans: a run of backticks pairs with the next run of the same length
    const codeClose = new Int32Array(n).fill(-1);
    const runLength = new Int32Array(n);
    const isCode = new Uint8Array(n);
    const starts = [];
    for (let i = 0; i < n;) {
        if (s[i] === '`' && !esc[i]) {
            let j = i;
            while (j < n && s[j] === '`')
                j += 1;
            starts.push(i);
            runLength[i] = j - i;
            i = j;
        }
        else
            i += 1;
    }
    const nextSame = new Int32Array(starts.length);
    const last = new Map();
    for (let r = starts.length - 1; r >= 0; r -= 1) {
        const len = runLength[starts[r]];
        nextSame[r] = last.get(len) ?? -1;
        last.set(len, r);
    }
    for (let r = 0; r < starts.length;) {
        const m = nextSame[r];
        if (m < 0) {
            r += 1;
            continue;
        }
        const open = starts[r];
        const close = starts[m];
        codeClose[open] = close;
        isCode.fill(1, open, close + runLength[close]);
        r = m + 1;
    }
    // Brackets and parentheses outside code, matched with a stack
    const bracketClose = new Int32Array(n).fill(-1);
    const parenClose = new Int32Array(n).fill(-1);
    const brackets = [];
    const parens = [];
    for (let i = 0; i < n; i += 1) {
        if (isCode[i] || esc[i])
            continue;
        const ch = s[i];
        if (ch === '[')
            brackets.push(i);
        else if (ch === ']') {
            const o = brackets.pop();
            if (o !== undefined)
                bracketClose[o] = i;
        }
        else if (ch === '(')
            parens.push(i);
        else if (ch === ')') {
            const o = parens.pop();
            if (o !== undefined)
                parenClose[o] = i;
        }
    }
    // A link's URL is never read for emphasis (a star in a path stays in the path)
    const cover = new Int32Array(n + 1);
    for (let o = 0; o < n; o += 1) {
        const c = bracketClose[o];
        if (c < 0 || s[c + 1] !== '(' || parenClose[c + 1] < 0)
            continue;
        cover[c + 2] += 1;
        cover[parenClose[c + 1]] -= 1;
    }
    const isUrl = new Uint8Array(n);
    for (let i = 0, depth = 0; i < n; i += 1) {
        depth += cover[i];
        if (depth > 0)
            isUrl[i] = 1;
    }
    // Emphasis runs: '**' is strong, '*' and '_' are em. Each closer kind has a next-closer table.
    const runKind = new Int8Array(n).fill(-1);
    const canOpen = new Uint8Array(n);
    const nextClose = [new Int32Array(n + 1), new Int32Array(n + 1), new Int32Array(n + 1)];
    const canClose = new Uint8Array(n);
    for (let i = 0; i < n;) {
        const ch = s[i];
        if ((ch !== '*' && ch !== '_') || esc[i] || isCode[i] || isUrl[i]) {
            i += 1;
            continue;
        }
        let j = i;
        while (j < n && s[j] === ch && !esc[j] && !isUrl[j])
            j += 1;
        const len = j - i;
        const kind = ch === '*' ? (len === 1 ? EM_STAR : len === 2 ? STRONG : -1) : len === 1 ? EM_UNDERSCORE : -1;
        if (kind >= 0) {
            const before = i > 0 ? s[i - 1] : ' ';
            const after = j < n ? s[j] : ' ';
            runKind[i] = kind;
            canOpen[i] = !isSpace(after) && (kind !== EM_UNDERSCORE || !isAlnum(before)) ? 1 : 0;
            canClose[i] = !isSpace(before) && (kind !== EM_UNDERSCORE || !isAlnum(after)) ? 1 : 0;
        }
        i = j;
    }
    for (const table of nextClose)
        table[n] = -1;
    for (let i = n - 1; i >= 0; i -= 1) {
        for (let k = 0; k < 3; k += 1)
            nextClose[k][i] = runKind[i] === k && canClose[i] ? i : nextClose[k][i + 1];
    }
    // Plain text of a range, with escapes resolved, for an image's alt text and spans past the depth limit
    const plainText = (start, end) => {
        let out = '';
        for (let i = start; i < end; i += 1) {
            if (s[i] === '\\' && i + 1 < end && esc[i + 1])
                i += 1;
            out += s[i];
        }
        return out;
    };
    const scan = (start, end, depth, inLink) => {
        const out = [];
        let buf = '';
        const push = (node) => {
            const prev = out[out.length - 1];
            if (node.type === 'text' && prev && prev.type === 'text')
                prev.text += node.text;
            else
                out.push(node);
        };
        const flush = () => {
            if (buf)
                push({ type: 'text', text: buf });
            buf = '';
        };
        let i = start;
        while (i < end) {
            const ch = s[i];
            if (ch === '\\' && i + 1 < end && esc[i + 1]) {
                buf += s[i + 1];
                i += 2;
                continue;
            }
            if (ch === '`' && !esc[i] && runLength[i] > 0) {
                const len = runLength[i];
                const close = codeClose[i];
                if (close >= 0 && close + len <= end) {
                    let code = s.slice(i + len, close);
                    if (code.length > 1 && code[0] === ' ' && code[code.length - 1] === ' ' && code.trim() !== '')
                        code = code.slice(1, -1);
                    flush();
                    push({ type: 'code', text: code });
                    i = close + len;
                }
                else {
                    buf += s.slice(i, i + len);
                    i += len;
                }
                continue;
            }
            // A link, or an image (`![alt](src)`), which reads as its alt text. Both are found at their first character.
            const image = ch === '!' && !esc[i] && i + 1 < end && s[i + 1] === '[';
            if ((ch === '[' || image) && !esc[i] && !isCode[i]) {
                const o = image ? i + 1 : i;
                const c = bracketClose[o];
                const p = c >= 0 && c + 1 < end && s[c + 1] === '(' ? parenClose[c + 1] : -1;
                if (p >= 0 && p < end) {
                    if (image)
                        buf += plainText(o + 1, c);
                    else {
                        const href = inLink ? null : linkHref(plainText(c + 2, p));
                        const children = depth + 1 < MAX_DEPTH ? scan(o + 1, c, depth + 1, true) : [{ type: 'text', text: plainText(o + 1, c) }];
                        flush();
                        if (href)
                            push({ type: 'link', href, children: children.length ? children : [{ type: 'text', text: href }] });
                        // Not safe, or a link inside a link: its text, and no link
                        else
                            children.forEach(push);
                    }
                    i = p + 1;
                    continue;
                }
            }
            const kind = runKind[i];
            if (kind >= 0) {
                const len = kind === STRONG ? 2 : 1;
                const j = canOpen[i] ? nextClose[kind][i + len] : -1;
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
    let indent = 0;
    let at = 0;
    while (at < line.length && (line[at] === ' ' || line[at] === '\t')) {
        indent += line[at] === '\t' ? 4 : 1;
        at += 1;
    }
    return { indent, at };
}
// Drops block quote markers ('> '), so a quote reads as its text
function stripQuote(line) {
    let i = 0;
    let quoted = false;
    for (;;) {
        let j = i;
        let spaces = 0;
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
    return { line: quoted ? line.slice(i) : line, quoted };
}
function isRule(line) {
    const { indent, at } = indentOf(line);
    if (indent > 3)
        return false;
    const mark = line[at];
    if (mark !== '-' && mark !== '*' && mark !== '_')
        return false;
    let count = 0;
    for (let i = at; i < line.length; i += 1) {
        if (line[i] === mark)
            count += 1;
        else if (line[i] !== ' ' && line[i] !== '\t')
            return false;
    }
    return count >= 3;
}
function headingOf(line) {
    const { indent, at } = indentOf(line);
    if (indent > 3 || line[at] !== '#')
        return null;
    let j = at;
    while (j < line.length && line[j] === '#')
        j += 1;
    const hashes = j - at;
    if (hashes > 6 || (line[j] !== ' ' && line[j] !== '\t'))
        return null;
    let text = line.slice(j).trim();
    // A closing run of '#' goes, when a space sets it off
    let k = text.length;
    while (k > 0 && text[k - 1] === '#')
        k -= 1;
    if (k < text.length && (k === 0 || text[k - 1] === ' ' || text[k - 1] === '\t'))
        text = text.slice(0, k).trim();
    if (!text)
        return null;
    return { depth: Math.min(hashes, 3), text };
}
function fenceOf(line) {
    const { indent, at } = indentOf(line);
    const mark = line[at];
    if (mark !== '`' && mark !== '~')
        return null;
    let j = at;
    while (j < line.length && line[j] === mark)
        j += 1;
    if (j - at < 3)
        return null;
    const info = line.slice(j).trim();
    if (mark === '`' && info.includes('`'))
        return null;
    const word = info.split(/\s/, 1)[0];
    return word ? { mark, length: j - at, indent, language: word } : { mark, length: j - at, indent };
}
function closesFence(line, fence) {
    const { at } = indentOf(line);
    let j = at;
    while (j < line.length && line[j] === fence.mark)
        j += 1;
    return j - at >= fence.length && line.slice(j).trim() === '';
}
function itemOf(line) {
    const { indent, at } = indentOf(line);
    const ch = line[at];
    let j = at;
    let ordered = false;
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
    const text = line.slice(j).trim();
    return text ? { indent, ordered, text } : null;
}
function isTableDelimiter(line) {
    if (line === undefined || !line.includes('|') || !line.includes('-'))
        return false;
    for (let i = 0; i < line.length; i += 1) {
        if ('|-: \t'.indexOf(line[i]) < 0)
            return false;
    }
    return true;
}
const paragraph = (lines) => {
    const children = parseInline(lines.join(' '));
    return children.length ? { type: 'paragraph', children } : null;
};
function flushItemLines(item) {
    if (item.lines) {
        const p = paragraph(item.lines);
        if (p)
            item.blocks.push(p);
        item.lines = null;
    }
}
function flushNested(item) {
    if (item.nested) {
        const { ordered, items } = item.nested;
        item.blocks.push({ type: 'list', ordered, items: items.map((lines) => [paragraph(lines)].filter(Boolean)) });
        item.nested = null;
    }
}
function flushItem(item) {
    flushItemLines(item);
    flushNested(item);
}
export function parseMarkdown(text) {
    const lines = text.split(/\r\n|\r|\n/);
    const blocks = [];
    let para = null;
    let list = null;
    let fence = null;
    const closePara = () => {
        if (para) {
            const p = paragraph(para);
            if (p)
                blocks.push(p);
            para = null;
        }
    };
    const closeList = () => {
        if (list) {
            list.items.forEach(flushItem);
            blocks.push({ type: 'list', ordered: list.ordered, items: list.items.map((item) => item.blocks) });
            list = null;
        }
    };
    const closeFence = (unclosed = false) => {
        if (fence) {
            // A fence still open at the end (a reply that is streaming) does not grow a blank last line
            if (unclosed && fence.lines.at(-1) === '')
                fence.lines.pop();
            const block = fence.language
                ? { type: 'code', language: fence.language, code: fence.lines.join('\n') }
                : { type: 'code', code: fence.lines.join('\n') };
            fence.into.push(block);
            fence = null;
        }
    };
    const newItem = (itemText) => ({ blocks: [], lines: [itemText], nested: null });
    for (let index = 0; index < lines.length; index += 1) {
        const raw = lines[index];
        if (fence) {
            const line = fence.quoted ? stripQuote(raw).line : raw;
            if (closesFence(line, fence)) {
                closeFence();
                continue;
            }
            // Up to the fence's own indent comes off each line
            let k = 0;
            while (k < fence.indent && line[k] === ' ')
                k += 1;
            fence.lines.push(line.slice(k));
            continue;
        }
        const { line, quoted } = stripQuote(raw);
        if (line.trim() === '') {
            closePara();
            if (list) {
                list.blank = true;
                flushItemLines(list.items[list.items.length - 1]);
            }
            continue;
        }
        const { indent } = indentOf(line);
        const opened = fenceOf(line);
        if (opened) {
            let into = blocks;
            const current = list;
            if (current && indent >= current.indent + 2) {
                const item = current.items[current.items.length - 1];
                flushItem(item);
                into = item.blocks;
                current.blank = false;
            }
            else {
                closePara();
                closeList();
            }
            fence = { ...opened, lines: [], quoted, into };
            continue;
        }
        if (list) {
            const current = list;
            const item = current.items[current.items.length - 1];
            const marker = isRule(line) ? null : itemOf(line);
            if (marker && marker.indent >= current.indent + 2) {
                // One level of nesting; anything deeper joins that level
                flushItemLines(item);
                if (item.nested && item.nested.ordered !== marker.ordered)
                    flushNested(item);
                if (!item.nested)
                    item.nested = { ordered: marker.ordered, indent: marker.indent, items: [] };
                item.nested.items.push([marker.text]);
                current.blank = false;
                continue;
            }
            if (marker && marker.ordered === current.ordered) {
                flushItem(item);
                current.items.push(newItem(marker.text));
                current.blank = false;
                continue;
            }
            const startsBlock = isRule(line) || marker || headingOf(line) || (line.includes('|') && isTableDelimiter(lines[index + 1]));
            if (!startsBlock && (!current.blank || indent >= current.indent + 2)) {
                const nested = item.nested;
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
        const heading = headingOf(line);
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
        if (line.includes('|') && isTableDelimiter(stripQuote(lines[index + 1] ?? '').line)) {
            closePara();
            const rows = [line.trim()];
            while (index + 1 < lines.length) {
                const next = stripQuote(lines[index + 1]).line;
                if (next.trim() === '' || !next.includes('|'))
                    break;
                rows.push(next.trim());
                index += 1;
            }
            blocks.push({ type: 'code', code: rows.join('\n'), table: true });
            continue;
        }
        const marker = indent <= 3 ? itemOf(line) : null;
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
