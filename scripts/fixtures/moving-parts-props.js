// Props for SiteSection, SiteHeader and Tabs as released in 2.41.0. Each case is [name, propsFactory].
// SiteSection and SiteHeader cases return props. Tabs cases return an element, built from the parts passed in.
// The fixture moving-parts-2.41.0.json holds what 2.41.0 rendered for them. Later versions must match it
// byte for byte when the new props are not used.
const React = require('react');
const { headerCases: releasedHeaderCases } = require('./site-parts-props');
const h = React.createElement;

const body = () => h('div', null, h('h2', { 'data-reveal': true }, 'Plans for Acme'), h('p', { 'data-reveal': true }, 'Dana Lee can start today.'));

const siteSectionCases = [
  ['plain', () => ({ children: body() })],
  ['panel', () => ({ frame: 'panel', children: body() })],
  ['rails', () => ({ frame: 'rails', children: body() })],
  ['inverse', () => ({ tone: 'inverse', children: body() })],
  ['glowSoft', () => ({ glow: 'soft', children: body() })],
  ['glowRings', () => ({ glow: 'rings', children: body() })],
  ['panelGlow', () => ({ frame: 'panel', glow: 'soft', children: body() })],
  ['reveal', () => ({ reveal: true, children: body() })],
  ['underHeader', () => ({ underHeader: true, children: body() })],
  ['spacingNone', () => ({ spacing: 'none', children: body() })],
  ['panelSpacingNone', () => ({ frame: 'panel', spacing: 'none', children: body() })],
  ['idAndLabel', () => ({ id: 'plans', 'aria-labelledby': 'plans-title', children: body() })],
];

const brand = { href: '#top', name: 'Acme' };
const links = [
  { label: 'Features', href: '#features', current: true },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '#docs' },
];
const withLinks = (extra) => () => ({ brand, links, actions: h('button', null, 'Log In'), ...extra });

const siteHeaderCases = [
  ...releasedHeaderCases,
  ['glass', withLinks({ surface: 'glass' })],
  ['clear', withLinks({ surface: 'clear' })],
  ['clearUntilScrolled', withLinks({ surface: 'clear-until-scrolled' })],
  ['linksCenter', withLinks({ linksAlign: 'center' })],
  ['roll', withLinks({ linkMotion: 'roll' })],
];

// Three tabs, the second selected. `tabProps` adds to each Tab, `containerProps` to the container.
const three = ({ TabsContainer, Tab }, containerProps = {}, tabProps = () => ({})) =>
  h(
    TabsContainer,
    containerProps,
    ['Overview', 'Plans', 'Members'].map((label, i) =>
      h(Tab, { key: label, label, isSelected: i === 1, onClickTab: () => {}, ...tabProps(i) }),
    ),
  );

const tabsCases = [
  ['plain', (parts) => three(parts, { 'aria-label': 'Acme' })],
  ['fill', (parts) => three(parts, { fill: true, 'aria-label': 'Acme' })],
  ['small', (parts) => three(parts, { 'aria-label': 'Acme' }, () => ({ size: 'small' }))],
  ['tiny', (parts) => three(parts, { 'aria-label': 'Acme' }, () => ({ size: 'tiny' }))],
  ['labelledBy', (parts) => three(parts, { 'aria-labelledby': 'acme-title' }, (i) => ({ id: `tab-${i}`, controls: `panel-${i}` }))],
  ['secondLabel', (parts) => three(parts, { 'aria-label': 'Acme' }, (i) => ({ secondLabel: `${i + 1} of 3` }))],
  ['decoIcon', (parts) => three(parts, { 'aria-label': 'Acme' }, () => ({ decoIcon: 'Home' }))],
  ['noneSelected', ({ TabsContainer, Tab }) =>
    h(TabsContainer, { 'aria-label': 'Acme' }, ['Overview', 'Plans', 'Members'].map((label) => h(Tab, { key: label, label, isSelected: false, onClickTab: () => {} })))],
  ['tabAlone', ({ Tab }) => h(Tab, { label: 'Overview', isSelected: true, onClickTab: () => {} })],
];

module.exports = { siteSectionCases, siteHeaderCases, tabsCases };
