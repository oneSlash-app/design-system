import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Timeline, { type TimelineItem } from "../components/timeline";

const meta: Meta<typeof Timeline> = {
  title: "Components/Timeline",
  component: Timeline,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "480px" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Timeline>;

const activity: TimelineItem[] = [
  { id: "a6", title: "Moved the launch to Friday", when: "Nov 16, 2026, 2:40 PM", dateTime: "2026-11-16T14:40", actor: { name: "Dana Lee" } },
  { id: "a5", title: "Opened a pull request", when: "Nov 16, 2026, 11:15 AM", dateTime: "2026-11-16T11:15", actor: { name: "Acme Agent", agent: true }, detail: "Updates the billing page and its tests", href: "/pulls/42" },
  { id: "a4", title: "Flagged a missing test", when: "Nov 15, 2026, 4:05 PM", dateTime: "2026-11-15T16:05", actor: { name: "Ben Carter" }, tag: { label: "Needs a test", color: "warning" } },
  { id: "a3", title: "Signed off the plan", when: "Nov 15, 2026, 10:30 AM", dateTime: "2026-11-15T10:30", actor: { name: "Omar Reyes" } },
  { id: "a2", title: "Added Ben Carter to the task", when: "Nov 14, 2026, 3:20 PM", dateTime: "2026-11-14T15:20", actor: { name: "Dana Lee" } },
  { id: "a1", title: "Created the task", when: "Nov 14, 2026, 9:00 AM", dateTime: "2026-11-14T09:00", actor: { name: "Dana Lee" } },
];

export const Activity: Story = {
  render: () => <Timeline aria-label="Activity" items={activity} />,
};

const versions: TimelineItem[] = [
  { id: "v5", title: "Version 5", when: "Nov 16, 2026, 2:40 PM", dateTime: "2026-11-16T14:40", actor: { name: "Dana Lee" }, tag: { label: "Current" } },
  { id: "v4", title: "Version 4", when: "Nov 16, 2026, 9:10 AM", dateTime: "2026-11-16T09:10", actor: { name: "Acme Agent", agent: true }, detail: "Added a step to back up the data" },
  { id: "v3", title: "Version 3", when: "Nov 15, 2026, 5:45 PM", dateTime: "2026-11-15T17:45", actor: { name: "Omar Reyes" } },
  { id: "v2", title: "Version 2", when: "Nov 15, 2026, 1:00 PM", dateTime: "2026-11-15T13:00", actor: { name: "Acme Agent", agent: true }, detail: "Split the release into two steps" },
  { id: "v1", title: "Version 1", when: "Nov 14, 2026, 10:20 AM", dateTime: "2026-11-14T10:20", actor: { name: "Acme Agent", agent: true } },
];

function VersionsDemo() {
  const [selected, setSelected] = useState("v5");
  return <Timeline id="versions" aria-label="Versions" items={versions} selectedId={selected} onSelect={setSelected} />;
}

export const Versions: Story = {
  render: () => <VersionsDemo />,
};

// 120 characters
const longTitle =
  "Changed the plan so the billing export runs every night and sends a short report to the finance team before the morning.";

export const Edges: Story = {
  tags: ["shell"],
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
      <Timeline
        id="edges-one"
        aria-label="One event"
        items={[{ id: "e1", title: "Created the task", when: "Nov 16, 2026, 2:40 PM", dateTime: "2026-11-16T14:40", actor: { name: "Dana Lee" } }]}
      />
      <Timeline
        id="edges-long"
        aria-label="Long title"
        items={[
          { id: "e3", title: longTitle, when: "Nov 16, 2026, 2:40 PM", dateTime: "2026-11-16T14:40", actor: { name: "Acme Agent", agent: true } },
          { id: "e2", title: "Created the task", when: "Nov 15, 2026, 9:00 AM", dateTime: "2026-11-15T09:00", actor: { name: "Ben Carter" } },
        ]}
      />
    </div>
  ),
};
