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
    // A plan with a `period` sets its amount apart: it is read back as the one price line the other cases write
    const price = props.period
      ? `\`\${${props.price.getText(sf)}} ${props.period.text}\``
      : props.price.getText(sf);
    return {
      name: props.name.getText(sf),
      price,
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

test('the pricing columns have the plan cards\' plans: names, prices, what each covers and include lists', () => {
  const cards = readPlans('pricing-section/cards.tsx');
  const columns = readPlans('pricing-section/columns.tsx');
  assert.equal(columns.length, 3);
  assert.deepEqual(columns, cards);
  assert.deepEqual(readPlanIds('pricing-section/columns.tsx'), readPlanIds('pricing-section/cards.tsx'));
});

test('every plan in the pricing section prices through formatMoney', () => {
  for (const file of ['pricing-section/cards.tsx', 'pricing-section/columns.tsx']) {
    for (const p of readPlans(file)) assert.match(p.price, /formatMoney\(\d+\)/, file);
  }
});

// Reads `const rows = [...]` from the plan comparison: each row's feature and its cells by plan id, as written in the source.
function readRows(file) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let list;
  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && node.name.getText(sf) === 'rows' && node.initializer && ts.isArrayLiteralExpression(node.initializer)) list = node.initializer;
    ts.forEachChild(node, visit);
  };
  visit(sf);
  assert.ok(list, `${file} has a rows array`);
  return list.elements.map((el) => {
    const props = Object.fromEntries(el.properties.map((p) => [p.name.getText(sf), p.initializer]));
    assert.ok(ts.isStringLiteral(props.feature), 'a feature is a plain string');
    return {
      feature: props.feature.text,
      // A string cell as its text; any other cell (the prices) as its source
      cells: Object.fromEntries(props.cells.properties.map((p) => [p.name.getText(sf), ts.isStringLiteral(p.initializer) ? p.initializer.text : p.initializer.getText(sf)])),
    };
  });
}

// Plan ids in order, as written in the plans array
function readPlanIds(file) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  return [...source.matchAll(/\{ id: '([a-z]+)', name:/g)].map((m) => m[1]);
}

const comparison = 'plan-comparison/table.tsx';
const unquote = (s) => s.replace(/^'|'$/g, '');

test("the plan comparison has the plan picker's plans word for word", () => {
  const picker = readPlans('plan-picker/cards.tsx');
  const compare = readPlans(comparison);
  assert.equal(compare.length, 3);
  assert.deepEqual(compare, picker);
  assert.deepEqual(readPlanIds(comparison), readPlanIds('plan-picker/cards.tsx'));
});

test('every include of every plan is in the comparison, and every cell is an include, Included or Not included', () => {
  const plans = readPlans(comparison);
  const ids = readPlanIds(comparison);
  const rows = readRows(comparison).filter((r) => r.feature !== 'Price');
  assert.deepEqual(rows.map((r) => r.feature), ['Members', 'AI agent responses', 'Storage', 'Export to PDF', 'Priority support']);
  plans.forEach((plan, i) => {
    const id = ids[i];
    const includes = plan.includes.map(unquote);
    for (const row of rows) {
      const cell = row.cells[id];
      assert.ok(cell, `${row.feature} has a cell for ${id}`);
      if (cell === 'Included') assert.ok(includes.includes(row.feature), `${id} includes ${row.feature}`);
      else if (cell === 'Not included') assert.ok(!includes.includes(row.feature), `${id} does not include ${row.feature}`);
      else assert.ok(includes.includes(cell), `${JSON.stringify(cell)} is an include of ${id}`);
    }
    // Each include shows once: as its own words, or as Included in the row it names
    for (const include of includes) {
      const shown = rows.filter((r) => r.cells[id] === include || (r.feature === include && r.cells[id] === 'Included'));
      assert.equal(shown.length, 1, `${id}: ${include} shows once`);
    }
  });
});

test("the comparison's Price row is each plan's price", () => {
  const plans = readPlans(comparison);
  const ids = readPlanIds(comparison);
  const [price, ...rest] = readRows(comparison);
  assert.equal(price.feature, 'Price');
  assert.ok(rest.every((r) => r.feature !== 'Price'));
  assert.deepEqual(Object.keys(price.cells), ids);
  plans.forEach((plan, i) => assert.equal(price.cells[ids[i]], plan.price, `${ids[i]} price`));
});
