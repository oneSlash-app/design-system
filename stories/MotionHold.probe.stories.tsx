import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Archive } from "lucide-react";
import Button from "../components/button";
import Drawer from "../components/drawer";
import DropZone from "../components/dropZone";
import ItemList, { moveItem } from "../components/itemList";
import MenuItem from "../components/menuItem";
import Modal from "../components/modal";
import Toaster, { toast } from "../components/toaster";

// Probes for tests/motion-hold.spec.ts. They are not part of the docs.
const meta: Meta = { title: "MotionHold", tags: ["!dev", "!autodocs", "test-only"] };
export default meta;
type Story = StoryObj;

// `answer` is what the app does with a change: takes it, refuses it, or takes it after half a second
type Answer = { answer: "now" | "never" | "late" };
const answering = (answer: Answer["answer"], change: () => void) => {
  if (answer === "now") change();
  if (answer === "late") setTimeout(change, 500);
};

export const DrawerProbe: StoryObj<Answer & { side: "start" | "end" }> = {
  args: { answer: "now", side: "end" },
  render: ({ answer, side }) => {
    const [open, setOpen] = useState(false);
    const [asking, setAsking] = useState(false);
    const [calls, setCalls] = useState(0);
    return (
      <div style={{ height: 600 }}>
        <Button size="medium" type="secondary" state="enabled" label="Open" onClickButton={() => setOpen(true)} />
        <output data-testid="calls">{calls}</output>
        <Drawer
          isOpen={open}
          side={side}
          title="Assign Task"
          onClose={() => {
            setCalls((n) => n + 1);
            answering(answer, () => setOpen(false));
          }}
        >
          <Button size="medium" type="secondary" state="enabled" label="Ask" onClickButton={() => setAsking(true)} />
          <p>Words.</p>
          <div style={{ height: 160 }} />
          <Modal isOpen={asking} onClose={() => setAsking(false)} title="Sure?">Words.</Modal>
        </Drawer>
      </div>
    );
  },
};

export const ToastProbe: Story = {
  render: () => {
    const [n, setN] = useState(0);
    return (
      <div style={{ height: 500, paddingTop: 320 }}>
        <Toaster />
        <button type="button" id="add" onClick={() => { setN(n + 1); toast({ message: `Toast ${n + 1}`, duration: n === 0 ? 900 : null }); }}>Add</button>
      </div>
    );
  },
};

const people = [
  { id: "budget", label: "Budget review" },
  { id: "hiring", label: "Hiring plan", secondLabel: "Two lines, so this row is taller" },
  { id: "launch", label: "Launch checklist" },
  { id: "critique", label: "Design critique" },
];

export const ListProbe: StoryObj<Answer & { action: boolean; many: boolean; few: boolean }> = {
  args: { answer: "now", action: false, many: false, few: false },
  render: ({ answer, action, many, few }) => {
    const [items, setItems] = useState(many ? Array.from({ length: 30 }, (_, i) => ({ id: `r${i}`, label: `Row ${i}` })) : few ? people.slice(0, 2) : people);
    const [calls, setCalls] = useState<string[]>([]);
    const [open, setOpen] = useState("");
    const call = (text: string) => setCalls((c) => [...c, text]);
    return (
      <div style={{ display: "flex", gap: 40, height: few ? 2000 : undefined }}>
        <div id="scroller" style={{ width: 320, height: many ? 300 : undefined, overflowY: many ? "auto" : undefined }}>
          <ItemList
            id="tasks"
            aria-label="Tasks"
            items={items}
            onSelect={setOpen}
            onReorder={(id, to) => {
              call(`${id}>${to}`);
              answering(answer, () => setItems((now) => moveItem(now, now.findIndex((i) => i.id === id), to)));
            }}
            rowAction={action ? {
              label: "Archive",
              icon: Archive,
              onAction: (id) => {
                call(`archive ${id}`);
                answering(answer, () => setItems((now) => now.filter((i) => i.id !== id)));
              },
            } : undefined}
          />
        </div>
        <div>
          <MenuItem id="folder" label="Plans folder" onClick={() => {}} onDropItem={(id) => call(`folder ${id}`)} />
          <button type="button" id="server" onClick={() => setItems((now) => now.slice(1))}>Server change</button>
          <output data-testid="calls">{calls.join(" ")}</output>
          <output data-testid="open">{open}</output>
        </div>
      </div>
    );
  },
};

export const DropProbe: Story = {
  render: () => <div style={{ width: 400, padding: 20 }}><DropZone id="files" label="Drop a picture here" onFiles={() => {}} /></div>,
};
