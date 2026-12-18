var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React from "react";
import CardGrid from "../components/cardGrid";
import Card from "../components/card";
var meta = {
    title: "Components/CardGrid",
    component: CardGrid,
};
export default meta;
// A drawing of a set width and height stands in for a photo, so each card in the masonry has its own shape
var picture = function (width, height, fill) {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='".concat(width, "' height='").concat(height, "' viewBox='0 0 ").concat(width, " ").concat(height, "'%3E%3Crect width='").concat(width, "' height='").concat(height, "' fill='%23").concat(fill, "'/%3E%3Ccircle cx='").concat(width * 0.7, "' cy='").concat(height * 0.3, "' r='").concat(Math.min(width, height) / 8, "' fill='%23f2c46d'/%3E%3C/svg%3E");
};
var projects = [
    { title: "Planning board", size: [400, 300], fill: "dfe9f2" },
    { title: "Mobile app", size: [300, 450], fill: "efe4d6" },
    { title: "Help center", size: [400, 400], fill: "e3efe6" },
    { title: "Team calendar", size: [400, 225], fill: "ece3f0" },
    { title: "Notes search", size: [300, 400], fill: "f2e6dc" },
    { title: "Plan agent", size: [400, 500], fill: "dfe9f2" },
    { title: "Status page", size: [400, 260], fill: "e3efe6" },
    { title: "Sign in", size: [300, 300], fill: "efe4d6" },
    { title: "Billing", size: [400, 320], fill: "ece3f0" },
    { title: "Reports", size: [300, 420], fill: "f2e6dc" },
    { title: "Onboarding", size: [400, 240], fill: "dfe9f2" },
    { title: "Settings", size: [400, 380], fill: "e3efe6" },
];
var projectCards = projects.map(function (_a) {
    var title = _a.title, _b = _a.size, width = _b[0], height = _b[1], fill = _a.fill;
    return (<Card key={title} look="open" href={"#".concat(title.toLowerCase().replace(/ /g, "-"))} picture={<img src={picture(width, height, fill)} width={width} height={height} alt="" style={{ display: "block", width: "100%", height: "auto" }}/>} title={title} meta="Acme"/>);
});
var Page = function (_a) {
    var children = _a.children;
    return <div style={{ padding: 24, maxWidth: 1200 }}>{children}</div>;
};
export var ThreeAcross = {
    name: "Three across",
    render: function () { return (<Page>
      <CardGrid>
        <Card icon="Sparkles" title="Plans write themselves" body="Acme drafts the plan from the notes your team already keeps."/>
        <Card icon="Users" title="One plan for every team" body="Dana Lee shares it once. Every team sees the same plan."/>
        <Card icon="Search" title="Search every note" body="Find a plan by any word in it."/>
        <Card icon="Calendar" title="Dates that move together" body="Move one task and the rest follow."/>
        <Card icon="Bot" title="An agent that knows the plan" body="Ask it what is late and who owns it."/>
      </CardGrid>
    </Page>); },
};
// Hairlines between open cards, across the rows and the columns, with no gap fill.
export var FourAcrossRuled = {
    name: "Four across ruled with open cards",
    render: function () { return (<Page>
      <CardGrid columns={4} ruled>
        <Card look="open" number={1} title="Write it down" body="Keep notes where the team works."/>
        <Card look="open" number={2} title="Turn notes into a plan" body="Acme reads the notes and drafts a plan with dates and owners."/>
        <Card look="open" number={3} title="Share it" body="One link for every team."/>
        <Card look="open" number={4} title="Keep it current" body="The plan moves when the notes do."/>
        <Card look="open" number={5} title="Ask the agent" body="It knows what is late and who owns it."/>
        <Card look="open" number={6} title="Look back" body="See how each plan changed."/>
      </CardGrid>
    </Page>); },
};
// Pictures of different shapes stack in columns with no holes. Tab goes through the cards in list order.
export var Masonry = {
    name: "Masonry of twelve project cards",
    render: function () { return (<Page>
      <CardGrid arrangement="masonry">{projectCards}</CardGrid>
    </Page>); },
};
// Shot at 375px only (the "phone" tag): two columns.
export var MasonryOnAPhone = {
    name: "Masonry on a phone",
    tags: ["phone"],
    render: function () { return (<Page>
      <CardGrid arrangement="masonry">{projectCards.slice(0, 6)}</CardGrid>
    </Page>); },
};
var flowCards = [
    <Card key="notes" title="Your notes" body="The team writes them where it works."/>,
    <Card key="agent" title="The agent" body="It reads the notes and drafts a plan."/>,
    <Card key="review" title="Your review" body="Dana Lee checks the plan and signs it off."/>,
    <Card key="plan" title="The plan" body="Every team sees the same dates and owners."/>,
];
// Steps in order: one row with arrows from lg, a column with arrows down below it. The arrows are not read.
export var Flow = {
    name: "Flow of four steps",
    render: function () { return (<Page>
      <CardGrid arrangement="flow">{flowCards}</CardGrid>
    </Page>); },
};
// Shot at 375px only (the "phone" tag): one column with arrows down.
export var FlowOnAPhone = {
    name: "Flow on a phone",
    tags: ["phone"],
    render: function () { return (<Page>
      <CardGrid arrangement="flow">{flowCards}</CardGrid>
    </Page>); },
};
// For tests/interactions.spec.ts only: swap a card for a taller one (same count), switch to a div, to grid, or take the grid away.
var Changing = function () {
    var _a = React.useState(false), swapped = _a[0], setSwapped = _a[1];
    var _b = React.useState(false), asDiv = _b[0], setAsDiv = _b[1];
    var _c = React.useState(true), masonry = _c[0], setMasonry = _c[1];
    var _d = React.useState(true), shown = _d[0], setShown = _d[1];
    var cards = projectCards.slice(0, 6);
    var tall = (<Card key="tall" look="open" href="#tall" picture={<img src={picture(300, 600, "ece3f0")} width={300} height={600} alt="" style={{ display: "block", width: "100%", height: "auto" }}/>} title="Tall card" meta="Acme"/>);
    return (<Page>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button type="button" onClick={function () { return setSwapped(true); }}>Swap</button>
        <button type="button" onClick={function () { return setAsDiv(true); }}>As div</button>
        <button type="button" onClick={function () { return setMasonry(false); }}>Grid</button>
        <button type="button" onClick={function () { return setShown(false); }}>Remove</button>
      </div>
      {shown && (<CardGrid arrangement={masonry ? "masonry" : "grid"} as={asDiv ? "div" : "ul"}>
          {swapped ? __spreadArray([cards[0], tall], cards.slice(2), true) : cards}
        </CardGrid>)}
    </Page>);
};
export var ChangingCards = {
    name: "Changing cards",
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Changing />; },
};
