import React from "react";
import PageHeader from "../components/pageHeader";
import Button from "../components/button";
import { Cluster, Stack } from "../components/layout";
var meta = {
    title: "Components/PageHeader",
    component: PageHeader,
    args: {
        eyebrow: "Design Translation · 2011",
        title: "Geocentric Clock",
        lede: "The arm stays still and the numbers come to it.",
    },
    argTypes: {
        level: { control: "select", options: [1, 2, 3] },
    },
    decorators: [
        function (Story) { return (<div style={{ padding: "16px" }}>
        <Story />
      </div>); },
    ],
};
export default meta;
export var Default = {};
/** Level 1 (the default) renders an h1 at the largest title size. */
export var Level1 = { args: { level: 1 } };
/** Renders an h2, one type step smaller than level 1. */
export var Level2 = { args: { level: 2 } };
/** Renders an h3, two type steps smaller than level 1. */
export var Level3 = { args: { level: 3 } };
/** A hero with a long title that has one very long word, and its two actions. For tests/interactions.spec.ts: nothing may scroll sideways at 375px. */
export var LongHeadlineHero = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Stack gap="xxlarge">
      <PageHeader level={1} eyebrow="Team workspace with an AI agent" title="Your whole team and its agent keep every channel, task, note and decision together, however Channelthreadandnotekeepingworkspaces it gets" lede="Talk in channels, follow each task in its own thread, and let the agent answer from what your team already decided."/>
      <Cluster>
        <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up"/>
        <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works"/>
      </Cluster>
    </Stack>); },
};
