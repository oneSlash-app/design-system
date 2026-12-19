import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Archive } from "lucide-react";
import ItemList from "../components/itemList";
import { SettingsLayout } from "../components/settingsSection";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import TitleBar from "../components/titleBar";
import TextField from "../components/textField";
import { moveItem } from "../internal/reorder";

const meta: Meta<typeof ItemList> = {
  title: "Components/ItemList",
  component: ItemList,
};

export default meta;
type Story = StoryObj<typeof ItemList>;

type Mail = { id: string; label: string; secondLabel: string };

const mail: Mail[] = [
  { id: "launch", label: "Ben Carter", secondLabel: "Launch plan is ready" },
  { id: "screens", label: "Omar Reyes", secondLabel: "New screens for Friday" },
  { id: "invoice", label: "Mia Park", secondLabel: "Invoice for October" },
  { id: "offsite", label: "Ana Silva", secondLabel: "Team offsite in March" },
  { id: "pricing", label: "Ben Carter", secondLabel: "Pricing table copy" },
  { id: "hiring", label: "Omar Reyes", secondLabel: "Two new designers" },
  { id: "budget", label: "Mia Park", secondLabel: "Budget for next year" },
  { id: "survey", label: "Leo Grant", secondLabel: "Survey results are in" },
  { id: "travel", label: "Ana Silva", secondLabel: "Travel for the offsite" },
  { id: "logo", label: "Ben Carter", secondLabel: "Logo files" },
  { id: "notes", label: "Omar Reyes", secondLabel: "Notes from Monday" },
  { id: "review", label: "Mia Park", secondLabel: "Review of the new home page" },
];

function InboxBox({ rows, field = false, archive = false, links = false }: { rows: Mail[]; field?: boolean; archive?: boolean; links?: boolean }) {
  const [list, setList] = React.useState(rows);
  const [current, setCurrent] = React.useState(rows[0].id);
  const [open, setOpen] = React.useState(false);
  const [reply, setReply] = React.useState("");
  const item = list.find((m) => m.id === current);

  const onArchive = () => {
    const at = list.findIndex((m) => m.id === current);
    const next = list.filter((m) => m.id !== current);
    setList(next);
    if (next.length) setCurrent(next[Math.min(at, next.length - 1)].id);
  };

  return (
    <SettingsLayout
      navWidth="wide"
      showContent={open}
      back={<Button type="tertiary" size="small" state="enabled" label="Back to Inbox" decoIcon="ChevronLeft" onClickButton={() => setOpen(false)} />}
      nav={
        <ItemList
          id="inbox"
          aria-label="Inbox"
          items={links ? list.map((m) => ({ ...m, href: `#${m.id}` })) : list}
          selectedId={current}
          onSelect={(id, how) => {
            setCurrent(id);
            setOpen(true);
            // An app replaces the address on a keyboard move, so Back does not step through each row. A click's link pushes it.
            if (links && how === "keyboard") window.history.replaceState(null, "", `#${id}`);
          }}
        />
      }
    >
      {item && (
        <>
          <TitleBar title={item.secondLabel} />
          <Paragraph>{item.label}: the details are in the brief. Reply here when you have read it.</Paragraph>
          {field && <TextField id="inbox-reply" label="Reply" value={reply} onChange={(e) => setReply(e.target.value)} />}
          {archive && <Button type="secondary" size="small" state="enabled" label="Archive" decoIcon="Archive" onClickButton={onArchive} />}
        </>
      )}
    </SettingsLayout>
  );
}

// Also shot at 375px, where the list is the whole screen until a row is opened
export const Inbox: Story = {
  tags: ["shell"],
  render: () => <InboxBox rows={mail.slice(0, 5)} />,
};

// Test-only: twelve rows and a field in the detail.
export const InboxProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <InboxBox rows={mail} field />,
};

// Test-only: an Archive Button removes the open row.
export const RemoveProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <InboxBox rows={mail.slice(0, 4)} archive />,
};

// Test-only: link rows, as an app with an address per item has.
export const LinkProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <InboxBox rows={mail.slice(0, 5)} links />,
};

const tasks = [
  { id: "budget", label: "Budget review" },
  { id: "hiring", label: "Hiring plan" },
  { id: "launch", label: "Launch checklist" },
  { id: "critique", label: "Design critique" },
];

function ReorderBox({ order = false, apply = "now" }: { order?: boolean; apply?: "now" | "later" | "never" }) {
  const [list, setList] = React.useState(tasks);
  const [current, setCurrent] = React.useState(tasks[0].id);
  // Counted in the page, not in state: a render of the list would hide how it behaves when nothing else renders it
  const calls = React.useRef(0);
  const callsEl = React.useRef<HTMLSpanElement>(null);
  return (
    <div className="flex flex-col gap-4 p-4">
      <div style={{ width: 288 }}>
        <ItemList
          id="tasks"
          aria-label="Tasks"
          items={list}
          selectedId={current}
          onSelect={(id) => setCurrent(id)}
          onReorder={(id, to) => {
            calls.current += 1;
            if (callsEl.current) callsEl.current.textContent = String(calls.current);
            const move = () => setList((now) => moveItem(now, now.findIndex((item) => item.id === id), to));
            if (apply === "now") move();
            else if (apply === "later") setTimeout(move, 150);
          }}
        />
      </div>
      {order && (
        <>
          <Paragraph>Order: {list.map((item) => item.label).join(", ")}</Paragraph>
          <Paragraph>Calls: <span ref={callsEl}>0</span></Paragraph>
        </>
      )}
    </div>
  );
}

// Each row has a handle. Space or Enter lifts a row, the arrow keys move it, Space or Enter drops it, Escape puts it back. A row can be dragged too.
export const Reorder: Story = {
  render: () => <ReorderBox />,
};

// A small button at the end of each row. A swipe of the row by touch does the same.
export const RowAction: Story = {
  render: () => {
    const [items, setItems] = useState(tasks);
    return (
      <div style={{ maxWidth: 360 }}>
        <ItemList
          id="row-action"
          aria-label="Tasks"
          items={items}
          onSelect={() => {}}
          rowAction={{ label: "Archive", icon: Archive, onAction: (id) => setItems((now) => now.filter((i) => i.id !== id)) }}
        />
      </div>
    );
  },
};

// Test-only: the order and the number of onReorder calls on screen, and a paragraph outside the list to drop on.
export const ReorderProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <ReorderBox order />,
};

// Test-only: the order is applied 150ms after onReorder, as an app does that saves first.
export const ReorderLaterProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <ReorderBox order apply="later" />,
};

// Test-only: onReorder is called and the order is never changed, as an app does that refuses the move.
export const ReorderRefusedProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <ReorderBox order apply="never" />,
};
