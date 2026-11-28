import React from "react";
import { CheckSquare, FileText, MessageSquare, Paperclip } from "lucide-react";
import SourceCard from "../components/sourceCard";
import { Grid as CardGrid } from "../components/layout";
var meta = {
    title: "Components/SourceCard",
    component: SourceCard,
    decorators: [
        function (Story) { return (<div style={{ maxWidth: "560px" }}>
        <Story />
      </div>); },
    ],
};
export default meta;
export var Grid = {
    render: function () { return (<CardGrid columns={2}>
      <SourceCard icon={FileText} title="Pricing notes" meta="Knowledge base · Updated Mar 4" href="/docs/pricing"/>
      <SourceCard icon={Paperclip} title="q3-budget.xlsx" meta="Files" href="/files/q3-budget"/>
      <SourceCard icon={MessageSquare} title="Launch plan thread" meta="Chat · #launch" href="/chat/launch"/>
      <SourceCard icon={CheckSquare} title="Write the release notes" meta="Task · Due Friday" onClick={function () { }}/>
      <SourceCard icon={FileText} title="A very long document title that cannot fit on one line of the card" meta="A very long place name that cannot fit on one line of the card either" href="https://example.com/long"/>
      <SourceCard icon={FileText} title="Roadmap" href="/docs/roadmap"/>
    </CardGrid>); },
};
export var Static = {
    render: function () { return <SourceCard icon={FileText} title="Weekly summary" meta="Made by Acme Agent · Today"/>; },
};
export var WithAction = {
    render: function () { return (<CardGrid columns={2}>
      <SourceCard icon={FileText} title="Pricing notes" meta="Knowledge base" action="Open" href="/docs/pricing"/>
      <SourceCard icon={CheckSquare} title="Write the release notes" meta="Task" action="Show" onClick={function () { }}/>
    </CardGrid>); },
};
