// Captured the 2.41.0 markup of SiteSection, SiteHeader and Tabs into moving-parts-2.41.0.json.
// Run once on the untouched 2.41.0 build. Do not re-run after the parts change: the fixture is the proof
// that they render the same without the new props.
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const { dist, htmlWhenReady } = require('../compile-dist');
const { siteSectionCases, siteHeaderCases, tabsCases } = require('./moving-parts-props');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const SiteSection = load('siteSection');
const SiteHeader = load('siteHeader');
const parts = { TabsContainer: load('tabsContainer'), Tab: load('tab') };

(async () => {
  const out = { siteSection: {}, siteHeader: {}, tabs: {} };
  for (const [name, props] of siteSectionCases) out.siteSection[name] = await htmlWhenReady(React.createElement(SiteSection, props()));
  for (const [name, props] of siteHeaderCases) out.siteHeader[name] = await htmlWhenReady(React.createElement(SiteHeader, props()));
  for (const [name, make] of tabsCases) out.tabs[name] = await htmlWhenReady(make(parts));
  fs.writeFileSync(path.join(__dirname, 'moving-parts-2.41.0.json'), JSON.stringify(out, null, 2) + '\n');
})();
