// Props for Card, PageShell, OnThisPage and the table cells as released in 2.42.1. Each case is [name, factory].
// A factory returns an element, built from the part (or, for tables, the parts) passed in.
// The fixture inner-pages-2.42.1.json holds what 2.42.1 rendered. Later versions must match it
// byte for byte when the new props are not used.
// OnThisPage root and keepInView are not cases: they act only in effects and handlers, not in the markup.
const React = require('react');
const h = React.createElement;

const picture = () => h('img', { src: '/plumvale.png', alt: 'Plumvale shop front' });

const cardCases = [
  ['plain', (Card) => h(Card, { title: 'Acme Starter', body: 'Dana Lee can start today.' })],
  ['openPictureLink', (Card) => h(Card, { look: 'open', picture: picture(), label: 'Case', title: 'Plumvale', meta: 'Ben Carter', href: '/plumvale' })],
  ['pictureFoot', (Card) => h(Card, { picture: picture(), picturePlacement: 'foot', title: 'Tindrel Labs', body: 'A short note.' })],
  ['wordsFoot', (Card) => h(Card, { wordsAt: 'foot', icon: 'Star', title: 'Acme Pro', body: 'Words at the foot.' })],
  ['accentChecks', (Card) => h(Card, { accent: true, title: 'Acme Team', checks: ['Ten seats', 'Shared notes'] })],
  ['locked', (Card) => h(Card, { look: 'open', picture: picture(), locked: 'Password', title: 'Tindrel Labs', href: '/tindrel' })],
  ['pictureRatio', (Card) => h(Card, { look: 'open', picture: picture(), pictureRatio: 1.5, title: 'Plumvale', headingLevel: 2 })],
  ['number', (Card) => h(Card, { number: 3, title: 'Acme Steps', body: 'Step three.' })],
  ['tag', (Card) => h(Card, { tag: h('span', null, 'Pro'), title: 'Acme Pro' })],
  ['external', (Card) => h(Card, { href: 'https://example.com', external: true, title: 'Acme Docs' })],
  ['headingLevel4', (Card) => h(Card, { headingLevel: 4, title: 'Tindrel Labs' })],
  ['boxLink', (Card) => h(Card, { href: '/plans', title: 'Acme Plans', body: 'Pick one.' })],
  ['accentLink', (Card) => h(Card, { accent: true, href: '/team', title: 'Acme Team' })],
  ['labelTag', (Card) => h(Card, { label: 'New', tag: h('span', null, 'Pro'), title: 'Plumvale' })],
  ['boxPictureBodyChecks', (Card) => h(Card, { picture: picture(), title: 'Acme Team', body: 'For small teams.', checks: ['Ten seats', 'Shared notes'] })],
  ['wordsFootPictureFoot', (Card) => h(Card, { wordsAt: 'foot', picturePlacement: 'foot', picture: picture(), title: 'Tindrel Labs', body: 'Words over the picture.' })],
];

const page = () => h('h2', { id: 'plans' }, 'Plans for Acme');
const rail = () => h('nav', null, 'On this page');

const pageShellCases = [
  ['plain', (PageShell) => h(PageShell, null, page())],
  ['wide', (PageShell) => h(PageShell, { wide: true }, page())],
  ['fluid', (PageShell) => h(PageShell, { fluid: true }, page())],
  ['aside', (PageShell) => h(PageShell, { aside: rail() }, page())],
  ['asideWide', (PageShell) => h(PageShell, { aside: rail(), wide: true, id: 'top' }, page())],
  ['asideFluid', (PageShell) => h(PageShell, { aside: rail(), fluid: true }, page())],
  ['sectionsAside', (PageShell) => h(PageShell, { sections: true, aside: rail() }, page())],
  ['sections', (PageShell) => h(PageShell, { sections: true, 'data-page': 'home' }, page())],
];

const items = [
  { id: 'start', label: 'Start' },
  { id: 'seats', label: 'Seats', level: 3 },
  { id: 'billing', label: 'Billing' },
];

const onThisPageCases = [
  ['twoLevels', (OnThisPage) => h(OnThisPage, { items })],
  ['named', (OnThisPage) => h(OnThisPage, { items, 'aria-label': 'In this guide', history: 'replace', offset: 80 })],
  ['oneItem', (OnThisPage) => h(OnThisPage, { items: [items[0]] })],
];

// A one-row table around the cells under test
const table = (parts, { head, cells, container }) =>
  h(parts.TableContainer, { 'aria-label': 'Members', ...container },
    h(parts.TableHeader, null, h(parts.TableRow, null, ...head)),
    h(parts.TableRow, null, ...cells));

const tableCases = [
  ['cell', (p) => table(p, { head: [h(p.TableHeaderCell, { key: 'a' }, 'Name')], cells: [h(p.TableCell, { key: 'a' }, 'Dana Lee')] })],
  ['cellWidth', (p) => table(p, {
    head: [h(p.TableHeaderCell, { key: 'a' }, 'Name'), h(p.TableHeaderCell, { key: 'b' }, 'Seats')],
    cells: [h(p.TableCell, { key: 'a', width: '40%', minWidth: '120px' }, 'Ben Carter'), h(p.TableCell, { key: 'b', align: 'right' }, '12')],
  })],
  ['rowHeader', (p) => table(p, {
    head: [h(p.TableHeaderCell, { key: 'a' }, 'Feature'), h(p.TableHeaderCell, { key: 'b' }, 'Acme')],
    cells: [h(p.TableCell, { key: 'a', rowHeader: true }, 'Shared notes'), h(p.TableCell, { key: 'b', align: 'center' }, 'Yes')],
  })],
  ['header', (p) => table(p, {
    head: [h(p.TableHeaderCell, { key: 'a', width: '30%', minWidth: '100px' }, 'Name'), h(p.TableHeaderCell, { key: 'b', align: 'center' }, 'Seats')],
    cells: [h(p.TableCell, { key: 'a' }, 'Plumvale'), h(p.TableCell, { key: 'b', align: 'center' }, '4')],
  })],
  ['headerSort', (p) => table(p, {
    head: [h(p.TableHeaderCell, { key: 'a', sort: 'ascending' }, 'Name'), h(p.TableHeaderCell, { key: 'b', sort: 'none', align: 'right' }, 'Seats')],
    cells: [h(p.TableCell, { key: 'a' }, 'Tindrel Labs'), h(p.TableCell, { key: 'b', align: 'right' }, '9')],
  })],
  ['headerSortDescending', (p) => table(p, {
    head: [h(p.TableHeaderCell, { key: 'a', sort: 'descending' }, 'Name')],
    cells: [h(p.TableCell, { key: 'a' }, 'Dana Lee')],
  })],
  ['stacked', (p) => table(p, {
    container: { stackOnPhone: true, minWidth: '640px' },
    head: [h(p.TableHeaderCell, { key: 'a' }, 'Logo'), h(p.TableHeaderCell, { key: 'b' }, 'Name'), h(p.TableHeaderCell, { key: 'c' }, 'Created')],
    cells: [h(p.TableCell, { key: 'a', lead: true }, 'A'), h(p.TableCell, { key: 'b' }, 'Acme'), h(p.TableCell, { key: 'c', label: 'Created' }, 'Dec 1')],
  })],
];

module.exports = { cardCases, pageShellCases, onThisPageCases, tableCases };
