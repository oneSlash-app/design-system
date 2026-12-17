// Props for Accordion as released in 2.40.0. Each case is [name, propsFactory].
// The fixture middle-parts-2.40.0.json holds what 2.40.0 rendered for them. Later versions must match it
// byte for byte when the new props are not used.
const React = require('react');
const h = React.createElement;

const three = () => [
  { id: 'refunds', title: 'Can I get a refund?', content: 'Acme refunds any plan in the first 30 days.' },
  { id: 'members', title: 'Can I add members?', content: 'Dana Lee can add members from the team page.' },
  { id: 'plans', title: 'Can I change plans?', content: 'You can change plans at any time.' },
];
const withIds = (list) => list.map((title, i) => ({ id: `q${i + 1}`, title, content: `Answer ${i + 1} from Acme.` }));
const titles = ['What is Acme?', 'Who is Dana Lee?', 'How do I start?', 'Where is the data kept?', 'Who can see my work?', 'How do I leave?', 'Can I export my data?'];

const accordionCases = [
  ['plain', () => ({ id: 'faq', items: three() })],
  ['defaultOpen', () => ({ id: 'faq', items: three(), defaultOpen: ['refunds'] })],
  ['oneOpen', () => ({ id: 'faq', items: three(), multiple: false, defaultOpen: ['members', 'plans'] })],
  ['headingLevel2', () => ({ id: 'faq', items: three(), headingLevel: 2 })],
  ['headingLevel4', () => ({ id: 'faq', items: three(), headingLevel: 4 })],
  ['controlled', () => ({ id: 'faq', items: three(), open: ['members'], defaultOpen: ['plans'] })],
  [
    'secondTitle',
    () => ({ id: 'faq', items: three().map((item, i) => ({ ...item, secondTitle: `Question ${i + 1} of 3` })), defaultOpen: ['refunds'] }),
  ],
  ['linkable', () => ({ id: 'faq', items: three(), linkable: true })],
  ['sixItems', () => ({ id: 'faq', items: withIds(titles.slice(0, 6)), defaultOpen: ['q1'] })],
  ['manyItems', () => ({ id: 'faq', items: withIds(titles), defaultOpen: ['q1'] })],
  [
    'richContent',
    () => ({
      id: 'faq',
      items: [
        { id: 'refunds', title: 'Can I get a refund?', content: h('p', null, 'Ask Dana Lee at ', h('a', { href: 'https://example.com/help' }, 'Acme help'), '.') },
        { id: 'plans', title: 'Can I change plans?', content: 'You can change plans at any time.' },
      ],
      defaultOpen: ['refunds'],
    }),
  ],
  ['single', () => ({ id: 'faq', items: three().slice(0, 1), defaultOpen: ['refunds'] })],
];

module.exports = { accordionCases };
