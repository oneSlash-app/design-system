// Captured the 2.38.0 markup of SiteHeader and SiteFooter into site-parts-2.38.0.json.
// Run once on the untouched 2.38.0 build. Do not re-run after the parts change: the fixture is the proof
// that they render the same without the new props.
const fs = require('node:fs');
const path = require('node:path');
const { dist, htmlWhenReady } = require('../compile-dist');
const { headerCases, footerCases } = require('./site-parts-props');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const SiteHeader = load('siteHeader');
const SiteFooter = load('siteFooter');
const React = require('react');

(async () => {
  const out = { siteHeader: {}, siteFooter: {} };
  for (const [name, props] of headerCases) out.siteHeader[name] = await htmlWhenReady(React.createElement(SiteHeader, props()));
  for (const [name, props] of footerCases) out.siteFooter[name] = await htmlWhenReady(React.createElement(SiteFooter, props()));
  fs.writeFileSync(path.join(__dirname, 'site-parts-2.38.0.json'), JSON.stringify(out, null, 2) + '\n');
})();
