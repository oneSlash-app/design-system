var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import React, { useEffect, useLayoutEffect, useState } from "react";
import SiteHeader from "../components/siteHeader";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import TabsContainer from "../components/tabsContainer";
import SiteSection from "../components/siteSection";
import Heading from "../components/heading";
import Tab from "../components/tab";
var meta = {
    title: "Components/SiteHeader",
    component: SiteHeader,
    parameters: { layout: "fullscreen" },
};
export default meta;
// The story frame pads its content; a site header is the top of a page, so it takes the padding back
var Bleed = function (_a) {
    var children = _a.children;
    return <div style={{ margin: "-1rem" }}>{children}</div>;
};
// A square mark for Acme, inline so the story needs no network
var logo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='28' viewBox='0 0 96 28'%3E%3Crect width='28' height='28' rx='7' fill='%23336' /%3E%3Ctext x='36' y='21' font-family='sans-serif' font-size='18' font-weight='700' fill='%23336'%3EAcme%3C/text%3E%3C/svg%3E";
var brand = { href: "/", name: "Acme", src: logo, width: 96, height: 28 };
var links = [
    { label: "Features", href: "#features", current: true },
    { label: "Pricing", href: "#pricing" },
    { label: "Documentation", href: "#documentation" },
    { label: "Changelog", href: "#changelog" },
    { label: "Company", href: "#company" },
];
// Log In is secondary: in the menu below md. Sign Up is the main action: in the bar at every width.
var actions = <Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in"/>;
var phoneAction = <Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up"/>;
var longLinks = [
    { label: "Product Features", href: "#features", current: true },
    { label: "Pricing and Plans", href: "#pricing" },
    { label: "Documentation", href: "#documentation" },
    { label: "Release Changelog", href: "#changelog" },
    { label: "About the Company", href: "#company" },
];
var Page = function () { return (<div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}>
    <Paragraph tone="secondary">Ship the launch plan this week. Ben Carter has the new screens.</Paragraph>
  </div>); };
// Also shot at 375px by tests/stories.spec.ts (the "shell" tag): the brand, Menu and one action in the bar
export var Links = {
    tags: ["shell"],
    render: function () { return (<Bleed>
      <SiteHeader brand={brand} links={links} actions={actions} phoneAction={phoneAction}/>
      <Page />
    </Bleed>); },
};
// Opens the menu once the page is up, so the story shows it
var OpenMenu = function (_a) {
    var children = _a.children;
    useEffect(function () {
        var _a;
        (_a = document.querySelector('button[aria-label="Menu"]')) === null || _a === void 0 ? void 0 : _a.click();
    }, []);
    return <>{children}</>;
};
// Shot at 375px only (the "phone" tag): the menu open, with the links and the other action
export var Phone = {
    tags: ["phone"],
    render: function () { return (<Bleed>
      <OpenMenu>
        <SiteHeader brand={brand} links={links} actions={actions} phoneAction={phoneAction}/>
        <Page />
      </OpenMenu>
    </Bleed>); },
};
// Shot at 768px only (the "tablet" tag): the full bar from md, with long labels
export var LongLabels = {
    tags: ["tablet"],
    render: function () { return (<Bleed>
      <SiteHeader brand={brand} links={longLinks} actions={actions} phoneAction={phoneAction}/>
      <Page />
    </Bleed>); },
};
var sectionLinks = {
    title: "Components",
    links: [
        { label: "Button", href: "#button" },
        { label: "Tag", href: "#tag", current: true },
        { label: "Tooltip", href: "#tooltip" },
    ],
};
// Also shot at 375px (the "shell" tag): the section's pages are only in the menu, so the bar is the same as in Links
export var SectionLinks = {
    tags: ["shell"],
    render: function () { return (<Bleed>
      <SiteHeader brand={brand} links={links.slice(0, 3)} actions={actions} phoneAction={phoneAction} sectionLinks={sectionLinks}/>
      <Page />
    </Bleed>); },
};
// Shot at 375px only (the "phone" tag): the menu open, the main links, then the section's pages, titled
export var SectionLinksOpen = {
    tags: ["phone", "!autodocs"],
    render: SectionLinks.render,
    play: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var _c;
        var canvasElement = _b.canvasElement;
        return __generator(this, function (_d) {
            (_c = canvasElement.querySelector('button[aria-label="Menu"]')) === null || _c === void 0 ? void 0 : _c.click();
            return [2 /*return*/];
        });
    }); },
};
// For tests/interactions.spec.ts only: a docs bar with section tabs as `nav`, no links and no actions, and the section's pages
export var SectionsOnlyProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function Render() {
        var _a = useState("components"), tab = _a[0], setTab = _a[1];
        return (<Bleed>
        <SiteHeader brand={brand} links={[]} sectionLinks={sectionLinks} nav={<TabsContainer fill>
              <Tab label="Guides" isSelected={tab === "guides"} onClickTab={function () { return setTab("guides"); }}/>
              <Tab label="Components" isSelected={tab === "components"} onClickTab={function () { return setTab("components"); }}/>
            </TabsContainer>}/>
        <Page />
      </Bleed>);
    },
};
// For tests/interactions.spec.ts only: no links, one action and a section with no pages, so the menu is as without `sectionLinks`
export var EmptySectionProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <SiteHeader brand={brand} links={[]} actions={actions} phoneAction={phoneAction} sectionLinks={{ title: "Components", links: [] }}/>
      <Page />
    </Bleed>); },
};
// For tests/interactions.spec.ts only: five links with long labels and two actions, checked at 375px and 768px
export var Probe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <SiteHeader brand={brand} links={longLinks} actions={actions} phoneAction={phoneAction}/>
      <main id="main" tabIndex={-1}>
        <Page />
      </main>
    </Bleed>); },
};
// For tests/interactions.spec.ts only: a Button that removes the header, so the test sees --os-header-offset go with it
export var UnmountProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function Render() {
        var _a = useState(true), shown = _a[0], setShown = _a[1];
        return (<Bleed>
        {shown && <SiteHeader brand={brand} links={links}/>}
        <Button size="medium" type="secondary" state="enabled" label="Remove Header" onClickButton={function () { return setShown(false); }}/>
      </Bleed>);
    },
};
// Stands in for a browser that opens a page already scrolled to its #hash (the story draws after the page loads, so the
// browser's own jump has passed). It scrolls first and lets the scroll event pass, and only then says the header may mount,
// so the header can only know it is scrolled by reading the scroll position when it mounts (a scroll after that would
// reach its listener and hide a missing mount read).
var useOpenedAtHash = function () {
    var atHash = location.hash === "#far-heading";
    var _a = useState(!atHash), ready = _a[0], setReady = _a[1];
    useLayoutEffect(function () {
        if (!atHash)
            return;
        var done = function () { return requestAnimationFrame(function () { return setReady(true); }); };
        window.addEventListener("scroll", done, { once: true });
        // The header mounting pushes the page down; without this the browser scrolls to keep the view, and that scroll event would
        // reach the header's listener. 200px short of the heading, so the header's own #hash correction has nothing to do either.
        document.documentElement.style.overflowAnchor = "none";
        window.scrollTo({ top: 1300, behavior: "instant" });
        return function () { return window.removeEventListener("scroll", done); };
    }, [atHash]);
    return ready;
};
// For tests/interactions.spec.ts only: a page tall enough to scroll, with stripes for the glass to blur and a heading far down.
// Pick the surface with `&args=surface:glass` in the story URL.
export var Surfaces = {
    tags: ["!dev", "!autodocs", "test-only"],
    args: { surface: "clear-until-scrolled" },
    render: function Render(args) {
        var ready = useOpenedAtHash();
        return (<Bleed>
      {ready && <SiteHeader {...args} brand={brand} links={links} actions={actions} phoneAction={phoneAction}/>}
      <main id="main" tabIndex={-1} style={{ height: 3000, backgroundImage: "repeating-linear-gradient(90deg, #888 0 40px, #ccc 40px 80px)" }}>
        <h2 id="far-heading" style={{ position: "relative", top: 1500 }}>
          Far down the page
        </h2>
      </main>
    </Bleed>);
    },
};
var ToneCopy = function (_a) {
    var title = _a.title;
    return (<div style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 240 }}>
    <Heading level={2}>{title}</Heading>
    <Paragraph tone="secondary">Dana Lee sets up the workspace once. Every team gets the same shared plan.</Paragraph>
  </div>);
};
// Room below the last section, so the tests can scroll every section past the bar
var toneRoom = <div style={{ height: 1600 }}/>;
// The name as text, in the text color, so the brand reads on both tones
var toneBrand = { href: "/", name: "Acme" };
// The bar takes the tone of what is under its bottom edge: dark over the inverse section, and over the turning section
// once it has turned. The shot is at the top, over the page.
export var FollowsTheTone = {
    name: "Follows the tone",
    render: function () { return (<Bleed>
      <SiteHeader surface="clear" followTone brand={toneBrand} links={links} actions={actions} phoneAction={phoneAction}/>
      <SiteSection id="page">
        <ToneCopy title="Plans that grow with Acme"/>
      </SiteSection>
      <SiteSection tone="inverse" id="inverse">
        <ToneCopy title="One plan for every team"/>
      </SiteSection>
      <SiteSection id="between">
        <ToneCopy title="Owners for every step"/>
      </SiteSection>
      <SiteSection toneTurn id="turns">
        <ToneCopy title="Ship on the same day"/>
      </SiteSection>
      <SiteSection id="after">
        <ToneCopy title="Start with Acme today"/>
      </SiteSection>
      {toneRoom}
    </Bleed>); },
};
// The same bar over a dark first section, pulled up under it: the bar is dark at the top of the page, as the shot shows.
// It turns to the page tone once the page section is under it.
export var DarkUnderTheBar = {
    name: "Dark under the bar",
    render: function () { return (<Bleed>
      <SiteHeader surface="clear" followTone brand={toneBrand} links={links} actions={actions} phoneAction={phoneAction}/>
      <SiteSection tone="inverse" underHeader id="inverse-first">
        <ToneCopy title="One plan for every team"/>
      </SiteSection>
      <SiteSection id="page">
        <ToneCopy title="Plans that grow with Acme"/>
      </SiteSection>
      {toneRoom}
    </Bleed>); },
};
// For tests/interactions.spec.ts only: the Follows the tone page with any surface (`&args=surface:glass`), or with a
// turning section first, pulled up under the bar, so it is under the bar when it turns (`&args=turnFirst:!true`)
export var FollowsTheToneProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    args: { surface: "clear", turnFirst: false },
    render: function (_a) {
        var turnFirst = _a.turnFirst, args = __rest(_a, ["turnFirst"]);
        return (<Bleed>
      <SiteHeader {...args} followTone brand={toneBrand} links={links} actions={actions} phoneAction={phoneAction}/>
      {turnFirst && (<SiteSection toneTurn underHeader id="first">
          <ToneCopy title="Ship on the same day"/>
        </SiteSection>)}
      <SiteSection id="page">
        <ToneCopy title="Plans that grow with Acme"/>
      </SiteSection>
      <SiteSection tone="inverse" id="inverse">
        <ToneCopy title="One plan for every team"/>
      </SiteSection>
      <SiteSection id="between">
        <ToneCopy title="Owners for every step"/>
      </SiteSection>
      <SiteSection toneTurn id="turns">
        <ToneCopy title="Ship on the same day"/>
      </SiteSection>
      <SiteSection id="after">
        <ToneCopy title="Start with Acme today"/>
      </SiteSection>
      {toneRoom}
    </Bleed>);
    },
};
