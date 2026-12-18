'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import SiteHeader from '../../components/siteHeader';
import SiteSection from '../../components/siteSection';
import Hero from '../../components/hero';
import Heading from '../../components/heading';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import TabPanel from '../../components/tabPanel';
import Paragraph from '../../components/paragraph';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Image from '../../components/image';
import { Stack } from '../../components/layout';
// The shapes take turns, so the columns end at different heights
var tall = { w: 600, h: 800 };
var portrait = { w: 600, h: 750 };
var square = { w: 640, h: 640 };
var wide = { w: 800, h: 450 };
var landscape = { w: 750, h: 600 };
// A stand-in for a picture in its own shape, w by h. A real site passes a screen of the work at its own size.
var picture = function (_a, fill, ink) {
    var w = _a.w, h = _a.h;
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ".concat(w, " ").concat(h, "'%3E%3Crect width='").concat(w, "' height='").concat(h, "' fill='%23").concat(fill, "'/%3E%3Crect x='").concat(w * 0.15, "' y='").concat(h * 0.15, "' width='").concat(w * 0.7, "' height='").concat(h * 0.7, "' rx='24' fill='%23ffffff'/%3E%3Crect x='").concat(w * 0.2, "' y='").concat(h * 0.22, "' width='").concat(w * 0.3, "' height='18' rx='9' fill='%23").concat(ink, "'/%3E%3Crect x='").concat(w * 0.2, "' y='").concat(h * 0.22 + 44, "' width='").concat(w * 0.5, "' height='14' rx='7' fill='%23dfe7ef'/%3E%3C/svg%3E");
};
// Dana Lee's made-up projects, newest first. A locked one opens on a password page. The same as in the case 'Work index'.
export var projects = [
    { id: 'invoice-agent', category: 'agents', title: 'Invoice agent', meta: 'Acme, Invoices', locked: true, shape: portrait, src: picture(portrait, 'e6efe9', '2f6b4f') },
    { id: 'schedule-agent', category: 'agents', title: 'Schedule agent', meta: 'Acme, Calendar', locked: false, shape: wide, src: picture(wide, 'eef2f6', 'aab8c6') },
    { id: 'support-inbox', category: 'products', title: 'Support inbox', meta: 'Acme, Help', locked: true, shape: square, src: picture(square, 'f1ece4', 'aab8c6') },
    { id: 'field-work-orders', category: 'products', title: 'Work orders on a phone', meta: 'Acme, Field', locked: false, shape: landscape, src: picture(landscape, 'e6efe9', 'aab8c6') },
    { id: 'billing-page', category: 'products', title: 'Billing page', meta: 'Acme, Billing', locked: false, shape: tall, src: picture(tall, 'eef2f6', '2f6b4f') },
    { id: 'design-tokens', category: 'systems', title: 'Design tokens', meta: 'Acme, Design system', locked: false, shape: wide, src: picture(wide, 'f1ece4', '2f6b4f') },
    { id: 'icon-set', category: 'systems', title: 'Icon set', meta: 'Acme, Design system', locked: false, shape: square, src: picture(square, 'e6efe9', 'aab8c6') },
    { id: 'letterforms', category: 'studies', title: 'Letterforms', meta: 'Own study', locked: false, shape: portrait, src: picture(portrait, 'eef2f6', 'aab8c6') },
    { id: 'paper-clock', category: 'studies', title: 'A clock made of paper', meta: 'Own study', locked: false, shape: landscape, src: picture(landscape, 'f1ece4', 'aab8c6') },
];
// The four kinds of work, as tiles in the hero. Each leads to a page of that kind, and counts its projects. Two are behind a password.
var kinds = [
    { id: 'agents', title: 'Agents', locked: true, src: picture(square, 'e6efe9', '2f6b4f') },
    { id: 'products', title: 'Products', locked: true, src: picture(square, 'eef2f6', 'aab8c6') },
    { id: 'systems', title: 'Systems', locked: false, src: picture(square, 'f1ece4', '2f6b4f') },
    { id: 'studies', title: 'Studies', locked: false, src: picture(square, 'e6efe9', 'aab8c6') },
];
var countIn = function (kind) { return projects.filter(function (p) { return p.category === kind; }).length; };
// The same kinds as filter tabs, 'All' first. Five choices, so a row of tabs, as the case 'Category filter on an index' says.
var categories = __spreadArray([{ value: 'all', label: 'All' }], kinds.map(function (k) { return ({ value: k.id, label: k.title }); }), true);
var inCategory = function (value) { return (value === 'all' ? projects : projects.filter(function (p) { return p.category === value; })); };
export default function ContentHomePagePortfolio() {
    // A real site keeps the choice in the address, such as '?category=agents'. The example has no router, so it holds it in state.
    var _a = useState('all'), category = _a[0], setCategory = _a[1];
    return (<>
      {/* Clear at the top, so the panel of the first section shows under it, and glass once the page scrolls under it. */}
      <SiteHeader brand={{ href: '#top', name: 'Dana Lee' }} links={[{ label: 'About', href: '#about' }, { label: 'Contact', href: '#contact' }]} surface="clear-until-scrolled" mainId="portfolio-main"/>
      <PageShell sections id="portfolio-main" tabIndex={-1}>
        {/* The first section is a panel that sits under the bar. The words are at the start, the four kinds of work under them. */}
        <SiteSection frame="panel" underHeader>
          <Hero layout="left" title="Dana Lee" lede="I design agents and products at Acme. Here is my work from the last six years." media={
        // Four across from lg, two on a phone: masonry keeps two columns on a phone, where the grid layout has one.
        // Each tile is one link, named by its title, so the picture passes alt="".
        <CardGrid columns={4} layout="masonry">
                {kinds.map(function (k) { return (<Card key={k.id} look="open" href={"#".concat(k.id)} picture={<Image src={k.src} alt="" width={square.w} height={square.h}/>} pictureRatio={1} title={k.title} headingLevel={2} meta={"".concat(countIn(k.id), " projects")} locked={k.locked ? 'Password' : undefined}/>); })}
              </CardGrid>}/>
        </SiteSection>
        <SiteSection>
          <Stack gap="xlarge">
            <Stack gap="medium">
              <Heading id="portfolio-projects-heading" level={2} size="h5">Projects</Heading>
              <TabsContainer aria-labelledby="portfolio-projects-heading">
                {categories.map(function (c) { return (<Tab key={c.value} id={"portfolio-tab-".concat(c.value)} controls={"portfolio-panel-".concat(c.value)} size="small" label={c.label} isSelected={c.value === category} onClickTab={function () { return setCategory(c.value); }}/>); })}
              </TabsContainer>
              <Paragraph role="status" tone="secondary" size="body2" measure="none">Showing {inCategory(category).length} of {projects.length}</Paragraph>
            </Stack>
            {categories.map(function (c) { return (<TabPanel key={c.value} id={"portfolio-panel-".concat(c.value)} labelledBy={"portfolio-tab-".concat(c.value)} selected={c.value === category}>
                {/* Each picture keeps its own shape, so the cards stack up tight in their columns.
                Tab and a screen reader still go in list order, across the top row first. */}
                <CardGrid columns={3} layout="masonry">
                  {inCategory(c.value).map(function (p) { return (<Card key={p.id} look="open" href={"#".concat(p.id)} picture={<Image src={p.src} alt="" width={p.shape.w} height={p.shape.h}/>} title={p.title} meta={p.meta} locked={p.locked ? 'Password' : undefined}/>); })}
                </CardGrid>
              </TabPanel>); })}
          </Stack>
        </SiteSection>
      </PageShell>
    </>);
}
