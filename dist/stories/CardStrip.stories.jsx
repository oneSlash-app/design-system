import React from "react";
import CardStrip from "../components/cardStrip";
import Card from "../components/card";
import Surface from "../components/surface";
import Tag from "../components/tag";
var meta = {
    title: "Components/CardStrip",
    component: CardStrip,
    parameters: { layout: "fullscreen" },
};
export default meta;
// A small piece of real UI on top of each card, as a demo card has
var mock = function (tag, line, meta) { return (<Surface padding="medium">
    <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
      <Tag variant="contained" size="small" label={tag}/>
      <span className="text-body2 text-fg-primary">{line}</span>
      <span className="font-mono text-caption text-fg-secondary">{meta}</span>
    </div>
  </Surface>); };
// Each card is a link, so Tab stops on it
var cards = [
    { id: "plans", label: "Plans", title: "One plan for every team", body: "Every team sees the same plan, and what changed since yesterday.", tag: "On track", line: "Spring release plan", meta: "Mar 4 · Dana Lee" },
    { id: "owners", label: "Owners", title: "Every task has one owner", body: "The name and the date sit under each task.", tag: "Dana Lee", line: "Write the launch notes", meta: "Due Mar 6" },
    { id: "notes", label: "Notes", title: "Notes beside the work", body: "Meeting notes link to the tasks they talk about.", tag: "3 links", line: "Weekly sync", meta: "Mar 3 · 5 people" },
    { id: "status", label: "Status", title: "See where each plan stands", body: "A tag on each plan shows if it is on track, late or done.", tag: "Late", line: "Pricing page", meta: "2 days over" },
    { id: "agent", label: "Agent", title: "An agent that knows the plan", body: "Ask what is late and get an answer with links.", tag: "Ask", line: "What is late this week?", meta: "2 tasks" },
    { id: "summary", label: "Summary", title: "The week at a glance", body: "Every Friday, a short note of what moved and what is still open.", tag: "Friday", line: "Week 10 summary", meta: "12 done · 3 open" },
];
var Strip = function (_a) {
    var _b = _a.count, count = _b === void 0 ? cards.length : _b;
    return (<div style={{ padding: "48px 0" }}>
    <CardStrip aria-label="What Acme can do">
      {cards.slice(0, count).map(function (c) { return (<Card key={c.id} look="open" href={"#".concat(c.id)} picture={mock(c.tag, c.line, c.meta)} label={c.label} title={c.title} body={c.body}/>); })}
    </CardStrip>
  </div>);
};
// Moves slowly to the left and starts over. The snapshot is the strip held at its start.
export var SixCards = {
    name: "Six cards",
    render: function () { return <Strip />; },
};
// With reduced motion nothing moves: no Button, no copy, and the row scrolls sideways
export var ReducedMotion = {
    name: "Reduced motion",
    tags: ["reduced-motion"],
    render: function () { return <Strip />; },
};
export var OnAPhone = {
    name: "On a phone",
    tags: ["phone"],
    render: function () { return <Strip />; },
};
// For tests/interactions.spec.ts: one set of three cards is narrower than a wide window, so copies fill the rest
export var ThreeCards = {
    name: "Three cards",
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Strip count={3}/>; },
};
