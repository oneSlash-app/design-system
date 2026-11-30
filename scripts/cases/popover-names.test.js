// A Popover is a dialog, and a dialog needs a name. In a case example it is named by its own aria-label or
// aria-labelledby, unless it holds only a `navigable` (or `role`d) Menu with its own aria-label: that Menu names
// itself, and the Popover around it stays unnamed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.join(__dirname, '..', '..', 'cases');

const tagName = (node, sf) => (ts.isJsxElement(node) ? node.openingElement.tagName.getText(sf) : node.tagName.getText(sf));
const attrs = (node) => (ts.isJsxElement(node) ? node.openingElement.attributes : node.attributes).properties;
const hasAttr = (node, name) => attrs(node).some((a) => ts.isJsxAttribute(a) && a.name.getText() === name);

// The elements of the Popover's children, leaving out whitespace and `{/* comments */}`
function realChildren(node) {
  if (!ts.isJsxElement(node)) return [];
  return node.children.filter((c) => {
    if (ts.isJsxText(c)) return c.getText().trim() !== '';
    if (ts.isJsxExpression(c) && !c.expression) return false;
    return true;
  });
}

function unnamedPopovers() {
  const found = [];
  for (const dir of fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const file of fs.readdirSync(path.join(root, dir.name)).filter((f) => f.endsWith('.tsx'))) {
      const rel = `${dir.name}/${file}`;
      const sf = ts.createSourceFile(rel, fs.readFileSync(path.join(root, rel), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const visit = (node) => {
        if ((ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) && tagName(node, sf) === 'Popover') {
          const named = hasAttr(node, 'aria-label') || hasAttr(node, 'aria-labelledby');
          const kids = realChildren(node);
          const menu = kids.length === 1 && (ts.isJsxElement(kids[0]) || ts.isJsxSelfClosingElement(kids[0])) && tagName(kids[0], sf) === 'Menu'
            && (hasAttr(kids[0], 'navigable') || hasAttr(kids[0], 'role')) && hasAttr(kids[0], 'aria-label');
          if (!named && !menu) found.push(`${rel}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`);
        }
        ts.forEachChild(node, visit);
      };
      visit(sf);
    }
  }
  return found;
}

test('every Popover in a case example has a name', () => {
  assert.deepEqual(unnamedPopovers(), []);
});
