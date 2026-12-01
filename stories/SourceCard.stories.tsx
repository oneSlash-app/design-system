import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { CheckSquare, FileText, MessageSquare, Paperclip } from "lucide-react";
import SourceCard from "../components/sourceCard";
import { Grid as CardGrid } from "../components/layout";

const meta: Meta<typeof SourceCard> = {
  title: "Components/SourceCard",
  component: SourceCard,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "560px" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SourceCard>;

export const Grid: Story = {
  render: () => (
    <CardGrid columns={2}>
      <SourceCard icon={FileText} title="Pricing notes" meta="Knowledge base · Updated Mar 4" href="/docs/pricing" />
      <SourceCard icon={Paperclip} title="q3-budget.xlsx" meta="Files" href="/files/q3-budget" />
      <SourceCard icon={MessageSquare} title="Launch plan thread" meta="Chat · #launch" href="/chat/launch" />
      <SourceCard icon={CheckSquare} title="Write the release notes" meta="Task · Due Friday" onClick={() => {}} />
      <SourceCard
        icon={FileText}
        title="A very long document title that cannot fit on one line of the card"
        meta="A very long place name that cannot fit on one line of the card either"
        href="https://example.com/long"
      />
      <SourceCard icon={FileText} title="Roadmap" href="/docs/roadmap" />
    </CardGrid>
  ),
};

export const Static: Story = {
  render: () => <SourceCard icon={FileText} title="Weekly summary" meta="Made by Acme Agent · Today" />,
};

export const WithAction: Story = {
  render: () => (
    <CardGrid columns={2}>
      <SourceCard icon={FileText} title="Pricing notes" meta="Knowledge base" action="Open" href="/docs/pricing" />
      <SourceCard icon={CheckSquare} title="Write the release notes" meta="Task" action="Show" onClick={() => {}} />
    </CardGrid>
  ),
};

// The page hears the link's click. This story keeps the page here with preventDefault; without it the link opens.
function LinkClickBox() {
  const [clicks, setClicks] = useState(0);
  return (
    <div>
      <SourceCard
        icon={FileText}
        title="Pricing notes"
        meta="Knowledge base"
        href="/docs/pricing"
        onLinkClick={(event) => {
          event.preventDefault();
          setClicks((n) => n + 1);
        }}
      />
      <p className="text-body2 text-fg-primary">
        Clicks: <output data-testid="link-clicks">{clicks}</output>
      </p>
    </div>
  );
}

export const LinkClick: Story = {
  render: () => <LinkClickBox />,
};
