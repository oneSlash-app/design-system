import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import TabbedPanels from "../components/tabbedPanels";
import Card from "../components/card";

const meta: Meta<typeof TabbedPanels> = {
  title: "Components/TabbedPanels",
  component: TabbedPanels,
};

export default meta;
type Story = StoryObj<typeof TabbedPanels>;

const areas = [
  { id: "inbox", label: "Inbox", decoIcon: "Inbox", body: "Every request from Acme customers lands in one list, sorted by what is due first." },
  { id: "projects", label: "Projects", decoIcon: "FolderOpen", body: "Group the work for each customer, with its files, notes and people in one place." },
  { id: "settings", label: "Settings", decoIcon: "Settings", body: "Pick who can see each project, and how often Acme sends a summary." },
];

const fiveSteps = [
  { id: "connect", label: "Connect your inbox", secondLabel: "Two minutes", body: "Sign in once and Acme reads new requests as they come in." },
  { id: "sort", label: "Sort what comes in", secondLabel: "By itself", body: "Each request gets a customer, a due date and the person who owns it." },
  { id: "draft", label: "Draft the answers", secondLabel: "You check each one", body: "Acme writes a first reply from your notes. Nothing is sent until you say so." },
  { id: "follow", label: "Follow up on time", secondLabel: "No reminders to set", body: "When a customer goes quiet, Acme asks you whether to send a short note." },
  { id: "report", label: "See the week at a glance", secondLabel: "Every Friday", body: "A summary of what came in, what went out and what is still open." },
];

type Item = { id: string; label: string; secondLabel?: string; decoIcon?: string; body: string };

const Panels = ({ items, layout }: { items: Item[]; layout?: "top" | "side" }) => {
  const [selected, setSelected] = useState(items[0].id);
  return (
    <TabbedPanels
      id="acme"
      aria-label="How Acme works"
      layout={layout}
      selected={selected}
      onSelect={setSelected}
      items={items.map(({ body, ...item }) => ({ ...item, panel: <Card title={item.label} body={body} /> }))}
    />
  );
};

export const Top: Story = {
  render: () => <Panels items={areas} />,
};

// Five steps in a column beside the panel from md
export const Side: Story = {
  render: () => <Panels items={fiveSteps} layout="side" />,
};

// On a phone the steps are one row that scrolls inside itself, over the panel
export const SideOnAPhone: Story = {
  name: "Side on a phone",
  tags: ["phone"],
  render: () => <Panels items={fiveSteps} layout="side" />,
};
