// Props for SectionIntro, Heading and SiteSection as released in 2.39.0. Each case is [name, propsFactory].
// The fixture opener-parts-2.39.0.json holds what 2.39.0 rendered for them. Later versions must match it
// byte for byte when the new props are not used.
const React = require('react');
const h = React.createElement;

const sectionIntroCases = [
  ['nameOnly', () => ({ name: 'Our approach' })],
  ['statement', () => ({ name: 'Our approach', statement: 'Acme builds tools that stay out of the way.' })],
  [
    'statementChildren',
    () => ({
      name: 'Our approach',
      statement: 'Acme builds tools that stay out of the way.',
      children: [h('p', { key: 'a' }, 'Dana Lee started Acme in 2020.'), h('p', { key: 'b' }, 'The team is small on purpose.')],
    }),
  ],
  ['withId', () => ({ name: 'Our approach', statement: 'Acme builds tools that stay out of the way.', id: 'approach' })],
];

const headingCases = [
  ['h4', () => ({ size: 'h4', children: 'Acme pricing' })],
  ['h5', () => ({ size: 'h5', children: 'Acme pricing' })],
  ['h6', () => ({ size: 'h6', children: 'Acme pricing' })],
  ['subtitle1', () => ({ size: 'subtitle1', children: 'Acme pricing' })],
  ['subtitle2', () => ({ size: 'subtitle2', children: 'Acme pricing' })],
  ['danger', () => ({ color: 'danger', children: 'Delete the Acme workspace' })],
  ['level1', () => ({ level: 1, size: 'h4', children: 'Acme pricing' })],
];

const siteSectionCases = [
  ['plain', () => ({ children: h('p', null, 'Dana Lee runs Acme.') })],
  ['panelGlow', () => ({ frame: 'panel', glow: 'soft', children: h('p', null, 'Dana Lee runs Acme.') })],
];

module.exports = { sectionIntroCases, headingCases, siteSectionCases };
