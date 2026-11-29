// The pricing section shows the same plans as the plan picker: one world for names, prices and what each includes.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.join(__dirname, '..', '..', 'cases');

// Reads `const plans = [...]` and returns each plan's name, price expression and include strings as written in the source.
function readPlans(file) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let list;
  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && node.name.getText(sf) === 'plans' && node.initializer && ts.isArrayLiteralExpression(node.initializer)) list = node.initializer;
    ts.forEachChild(node, visit);
  };
  visit(sf);
  assert.ok(list, `${file} has a plans array`);
  return list.elements.map((el) => {
    const props = Object.fromEntries(el.properties.map((p) => [p.name.getText(sf), p.initializer]));
    return {
      name: props.name.getText(sf),
      price: props.price.getText(sf),
      includes: props.includes.elements.map((e) => e.getText(sf)),
    };
  });
}

test('the pricing section has the plan picker\'s plans: names, prices and include lists', () => {
  const picker = readPlans('plan-picker/cards.tsx');
  const pricing = readPlans('pricing-section/cards.tsx');
  assert.equal(pricing.length, 3);
  assert.deepEqual(pricing, picker);
});

test('every plan in the pricing section prices through formatMoney', () => {
  for (const p of readPlans('pricing-section/cards.tsx')) assert.match(p.price, /formatMoney\(\d+\)/);
});
