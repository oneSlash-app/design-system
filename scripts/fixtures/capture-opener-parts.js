// Captured the 2.39.0 markup of SectionIntro, Heading and SiteSection into opener-parts-2.39.0.json.
// Run once on the untouched 2.39.0 build. Do not re-run after the parts change: the fixture is the proof
// that they render the same without the new props.
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const { dist, htmlWhenReady } = require('../compile-dist');
const { sectionIntroCases, headingCases, siteSectionCases } = require('./opener-parts-props');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const SectionIntro = load('sectionIntro');
const Heading = load('heading');
const SiteSection = load('siteSection');

(async () => {
  const out = { sectionIntro: {}, heading: {}, siteSection: {} };
  for (const [name, props] of sectionIntroCases) out.sectionIntro[name] = await htmlWhenReady(React.createElement(SectionIntro, props()));
  for (const [name, props] of headingCases) out.heading[name] = await htmlWhenReady(React.createElement(Heading, props()));
  for (const [name, props] of siteSectionCases) out.siteSection[name] = await htmlWhenReady(React.createElement(SiteSection, props()));
  fs.writeFileSync(path.join(__dirname, 'opener-parts-2.39.0.json'), JSON.stringify(out, null, 2) + '\n');
})();
