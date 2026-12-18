import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import MediaRow, { MediaRows } from "../components/mediaRow";
import Image from "../components/image";

const meta: Meta<typeof MediaRow> = {
  title: "Components/MediaRow",
  component: MediaRow,
};

export default meta;
type Story = StoryObj<typeof MediaRow>;

// Drawings stand in for pictures of the product. A real page passes screenshots.
const channels =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23eef2f6'/%3E%3Crect x='30' y='30' width='120' height='260' rx='10' fill='%23dfe7ef'/%3E%3Crect x='170' y='40' width='200' height='36' rx='10' fill='%23ffffff'/%3E%3Crect x='230' y='96' width='220' height='36' rx='10' fill='%232f6b4f'/%3E%3Crect x='170' y='152' width='180' height='36' rx='10' fill='%23ffffff'/%3E%3Crect x='170' y='250' width='280' height='36' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";
const notes =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23efe9df'/%3E%3Crect x='40' y='40' width='400' height='40' rx='10' fill='%23ffffff'/%3E%3Crect x='40' y='100' width='190' height='170' rx='10' fill='%23ffffff'/%3E%3Crect x='250' y='100' width='190' height='80' rx='10' fill='%23dfe7ef'/%3E%3Crect x='250' y='190' width='190' height='80' rx='10' fill='%23dfe7ef'/%3E%3C/svg%3E";
const agent =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23e6efe9'/%3E%3Crect x='40' y='40' width='260' height='40' rx='10' fill='%23ffffff'/%3E%3Crect x='180' y='100' width='260' height='60' rx='10' fill='%232f6b4f'/%3E%3Crect x='40' y='180' width='300' height='60' rx='10' fill='%23ffffff'/%3E%3Crect x='40' y='256' width='200' height='30' rx='10' fill='%23dfe7ef'/%3E%3C/svg%3E";

const Page = ({ children }: { children: React.ReactNode }) => <div style={{ padding: 24, maxWidth: 1200 }}>{children}</div>;

export const OneRow: Story = {
  name: "One row",
  render: () => (
    <Page>
      <MediaRow
        title="Channels and threads"
        body="Talk in channels. Turn any message into a task with its own thread, so Dana Lee sees what she owns."
        proof="One place for talk and for tasks."
        media={<Image src={channels} alt="A channel with three messages and a list of channels beside it" width={480} height={320} />}
      />
    </Page>
  ),
};

export const IconRows: Story = {
  name: "Icon rows",
  render: () => (
    <Page>
      <MediaRow
        title="Notes the whole team can search"
        body="Write a note once. Everyone at Acme finds it in the same place."
        items={[
          { icon: "Search", title: "Search finds the decision", body: "Not only the message that mentions it." },
          { icon: "Users", title: "One shelf for the team", body: "A note is shared when you write it." },
          { icon: "History", title: "Older notes stay", body: "Every change keeps the version before it." },
        ]}
        side="start"
        media={<Image src={notes} alt="A search box over a page of notes and two smaller notes" width={480} height={320} />}
      />
    </Page>
  ),
};

export const ThreeRowsAlternating: Story = {
  name: "Three rows alternating",
  render: () => (
    <Page>
      <MediaRows alternate>
        <MediaRow
          title="Channels and threads"
          body="Talk in channels. Turn any message into a task with its own thread."
          proof="One place for talk and for tasks."
          media={<Image src={channels} alt="A channel with three messages and a list of channels beside it" width={480} height={320} />}
        />
        <MediaRow
          title="Notes the whole team can search"
          body="Write a note once. Everyone at Acme finds it in the same place."
          proof="Search finds a decision, not only a message."
          media={<Image src={notes} alt="A search box over a page of notes and two smaller notes" width={480} height={320} />}
        />
        <MediaRow
          title="Answers that show their source"
          body="Ask a question. The agent answers and links to the message it used."
          proof="Its answers say where they came from."
          media={<Image src={agent} alt="The agent's reply to a question, with the message it used linked under it" width={480} height={320} />}
        />
      </MediaRows>
    </Page>
  ),
};
