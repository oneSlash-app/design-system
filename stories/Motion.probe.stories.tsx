import React, { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Button from "../components/button";
import Card from "../components/card";
import IconButton from "../components/iconButton";
import LinkCard from "../components/linkCard";
import LinkRows from "../components/linkRows";
import MenuItem from "../components/menuItem";
import PeoplePicker from "../components/peoplePicker";
import Popover from "../components/popover";
import Select from "../components/select";
import Switch from "../components/switch";
import Tag from "../components/tag";

// For tests/motion.spec.ts only
const meta: Meta = { title: "Motion", tags: ["!dev", "!autodocs", "test-only"] };

export default meta;
type Story = StoryObj;

export const PressProbe: Story = {
  render: () => {
    const [clicks, setClicks] = useState(0);
    const button = { size: "large", type: "primary", state: "enabled" } as const;
    return (
      <div style={{ display: "grid", gap: 24, justifyItems: "start", height: 2000, alignContent: "start" }}>
        <Button {...button} label="Save" onClickButton={() => setClicks((n) => n + 1)} />
        <output data-testid="clicks">{clicks}</output>
        <Button {...button} label="Stuck" state="disabled" />
        <Button {...button} label="Waiting" loading />
        {/* The two ways an app's own class can place a control: Tailwind v3 sets transform, v4 sets translate */}
        <div style={{ position: "relative", width: 300, height: 60 }}>
          <div className="[&>button]:absolute [&>button]:left-1/2 [&>button]:[transform:translateX(-50%)]">
            <Button {...button} label="By transform" />
          </div>
        </div>
        <div style={{ position: "relative", width: 300, height: 60 }}>
          <div className="[&>button]:absolute [&>button]:left-1/2 [&>button]:[translate:-50%_0]">
            <Button {...button} label="By translate" />
          </div>
        </div>
        <div style={{ width: 600 }}><MenuItem label="Wide row" onClick={() => {}} /></div>
        <div style={{ width: 300 }}><Card title="Linked card" body="Words." href="#card" /></div>
        <div style={{ width: 300 }}><Card title="Plain card" body="Words." /></div>
        <Button {...button} label="Linked button" href="#linked" />
        <div style={{ width: 300 }}><MenuItem label="Linked row" href="#row" /></div>
        <div style={{ width: 300 }}><MenuItem label="Row with a link" onClick={() => {}} rightAction={<a href="#own">Own link</a>} /></div>
        <IconButton size="large" state="enabled" color="tertiary" iconName="Plus" ariaLabel="Add" />
        <Tag variant="contained" size="medium" label="Design" onClick={() => {}} />
        <div style={{ width: 300 }}><LinkCard title="Link card" href="#link-card" /></div>
        <div style={{ width: 300 }}><LinkRows items={[{ label: "Notes", href: "#notes" }]} /></div>
      </div>
    );
  },
};

// `answer` is what the parent does with a change: takes it, ignores it, or takes it after half a second
export const SwitchProbe: StoryObj<{ answer: "now" | "never" | "late"; disabled: boolean; busy: boolean }> = {
  args: { answer: "now", disabled: false, busy: false },
  render: ({ answer, disabled, busy }) => {
    const [checked, setChecked] = useState(false);
    const [calls, setCalls] = useState<boolean[]>([]);
    return (
      <div style={{ width: 360, padding: "40px 16px" }}>
        <Switch
          label="Email alerts"
          checked={checked}
          disabled={disabled}
          busy={busy}
          onChange={(next) => {
            setCalls((c) => [...c, next]);
            if (answer === "now") setChecked(next);
            if (answer === "late") setTimeout(() => setChecked(next), 500);
          }}
        />
        <button type="button" id="by-app" onClick={() => setChecked(true)}>On</button>
        <output data-testid="calls">{calls.join(" ")}</output>
      </div>
    );
  },
};

export const OpenProbe: Story = {
  render: () => {
    const anchor = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState("a");
    const [query, setQuery] = useState("");
    return (
      <div style={{ display: "grid", gap: 24, justifyItems: "start", height: 500, alignContent: "start" }}>
        <Button ref={anchor} size="large" type="secondary" state="enabled" label="More actions here" onClickButton={() => setOpen((o) => !o)} />
        <button type="button" id="by-code" onClick={() => setTimeout(() => setOpen(true), 50)}>Open by code</button>
        <Popover anchorEl={anchor.current} open={open} onClose={() => setOpen(false)} aria-label="Actions">
          <div style={{ width: 240, height: 120 }}>Content</div>
        </Popover>
        <div style={{ width: 240 }}>
          <Select aria-label="Letter" value={value} onChange={(v) => setValue(v as string)} options={[{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }]} />
          <PeoplePicker id="people" label="People" people={[{ id: "1", name: "Ada Moss", email: "ada@example.com" }]} value={[]} onChange={() => {}} query={query} onQueryChange={setQuery} />
        </div>
      </div>
    );
  },
};
