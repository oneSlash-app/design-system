// Captured the 2.40.0 markup of Accordion into middle-parts-2.40.0.json.
// Run once on the untouched 2.40.0 build. Do not re-run after the part changes: the fixture is the proof
// that it renders the same without the new props.
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const { dist, htmlWhenReady } = require('../compile-dist');
const { accordionCases } = require('./middle-parts-props');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const Accordion = load('accordion');

(async () => {
  const out = { accordion: {} };
  for (const [name, props] of accordionCases) out.accordion[name] = await htmlWhenReady(React.createElement(Accordion, props()));
  fs.writeFileSync(path.join(__dirname, 'middle-parts-2.40.0.json'), JSON.stringify(out, null, 2) + '\n');
})();
