// Props for SiteHeader and SiteFooter as released in 2.38.0. Each case is [name, propsFactory].
// The fixture site-parts-2.38.0.json holds what 2.38.0 rendered for them. Later versions must match it
// byte for byte when the new props are not used.
const React = require('react');
const h = React.createElement;

const brand = { href: '#top', name: 'Acme' };
const links = [
  { label: 'Features', href: '#features', current: true },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '#docs' },
];
const tabs = () => h('div', { id: 'tabs' }, 'Guides');
const sectionLinks = {
  title: 'Components',
  links: [
    { label: 'Button', href: '#button' },
    { label: 'Tag', href: '#tag', current: true },
    { label: 'Tooltip', href: '#tooltip' },
  ],
};

const headerCases = [
  ['full', () => ({ brand, links, actions: h('button', null, 'Log In'), phoneAction: h('button', null, 'Sign Up') })],
  ['nav', () => ({ brand, links, nav: tabs() })],
  ['sectionLinks', () => ({ brand, links, actions: h('button', null, 'Log In'), phoneAction: h('button', null, 'Sign Up'), sectionLinks })],
  ['noLinks', () => ({ brand, links: [], phoneAction: h('button', null, 'Search') })],
  ['logoBrand', () => ({ brand: { ...brand, src: '/logo.svg', width: 96, height: 28 }, links, actions: h('button', null, 'Log In') })],
  ['labels', () => ({ brand, links, menuLabel: 'Open menu', skipLabel: 'Skip to the page', mainId: 'page' })],
  ['actionsOnly', () => ({ brand, links: [], actions: h('button', null, 'Log In') })],
];

const footerCases = [
  [
    'full',
    () => ({
      brand,
      columns: [
        { title: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'Pricing', href: '#pricing' }] },
        { title: 'Company', links: [{ label: 'About', href: '#about' }, { label: 'Status', href: 'https://status.example.com', external: true }] },
      ],
      links: [{ label: 'Privacy', href: '#privacy' }, { label: 'Terms', href: '#terms' }],
      legal: '© 2026 Acme. All rights reserved.',
    }),
  ],
  ['linksOnly', () => ({ links: [{ label: 'Privacy', href: '#privacy' }, { label: 'Terms', href: '#terms', external: true }] })],
  ['empty', () => ({})],
  [
    'fiveColumns',
    () => ({
      brand,
      columns: ['A', 'B', 'C', 'D', 'E'].map((t) => ({ title: t, links: [{ label: `${t} one`, href: `#${t}` }] })),
    }),
  ],
];

module.exports = { headerCases, footerCases };
