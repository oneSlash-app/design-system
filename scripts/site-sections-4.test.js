// Site sections batch 4 (moving parts). Released markup comes from scripts/fixtures/moving-parts-2.41.0.json.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { dist, htmlWhenReady } = require('./compile-dist');
const { siteSectionCases, siteHeaderCases, tabsCases } = require('./fixtures/moving-parts-props');
const fixture = require('./fixtures/moving-parts-2.41.0.json');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const SiteSection = load('siteSection');
const SiteHeader = load('siteHeader');
const parts = { TabsContainer: load('tabsContainer'), Tab: load('tab') };

test('SiteSection released cases are unchanged', async () => {
  assert.equal(siteSectionCases.length, Object.keys(fixture.siteSection).length);
  for (const [name, props] of siteSectionCases) {
    assert.equal(await htmlWhenReady(React.createElement(SiteSection, props())), fixture.siteSection[name], name);
  }
});

test('SiteHeader released cases are unchanged', async () => {
  assert.equal(siteHeaderCases.length, Object.keys(fixture.siteHeader).length);
  for (const [name, props] of siteHeaderCases) {
    assert.equal(await htmlWhenReady(React.createElement(SiteHeader, props())), fixture.siteHeader[name], name);
  }
});

test('TabsContainer and Tab released cases are unchanged', async () => {
  assert.equal(tabsCases.length, Object.keys(fixture.tabs).length);
  for (const [name, make] of tabsCases) {
    assert.equal(await htmlWhenReady(make(parts)), fixture.tabs[name], name);
  }
});
