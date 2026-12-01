import React, { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Composer from "../components/composer";
import IconButton from "../components/iconButton";
import Tag from "../components/tag";
import FileChip from "../components/fileChip";
import Alert from "../components/alert";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import { Cluster } from "../components/layout";
import Menu from "../components/menu";
import MenuItem from "../components/menuItem";

const meta: Meta<typeof Composer> = {
  title: "Components/Composer",
  component: Composer,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "560px" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Composer>;

type Props = Omit<React.ComponentProps<typeof Composer>, "id" | "value" | "onChange" | "onSubmit" | "aria-label">;

// The caller owns the value and clears it once the message is taken
function Box({ initial = "", ...props }: Props & { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <Composer
      id="story-composer"
      aria-label="Message Acme Agent"
      placeholder="Message Acme Agent"
      value={value}
      onChange={setValue}
      onSubmit={() => setValue("")}
      {...props}
    />
  );
}

const tools = (
  <>
    <IconButton color="iconOnly" state="enabled" size="small" iconName="Paperclip" ariaLabel="Attach Files" />
    <IconButton color="iconOnly" state="enabled" size="small" iconName="AtSign" ariaLabel="Mention" />
  </>
);

export const Empty: Story = { render: () => <Box /> };

export const WithText: Story = {
  render: () => <Box initial={"Can you check the numbers in the Q3 plan?\nThe March rows look off."} />,
};

export const WithTools: Story = { render: () => <Box tools={tools} initial="Here is the sheet." /> };

export const WithAttachments: Story = {
  render: () => (
    <Box
      tools={tools}
      initial="Both files are attached."
      above={
        <Cluster gap="small">
          <Tag variant="contained" size="medium" label="q3-plan.xlsx" iconName="FileSpreadsheet" />
          <Tag variant="contained" size="medium" label="notes.pdf" iconName="FileText" />
        </Cluster>
      }
    />
  ),
};

export const Stop: Story = { render: () => <Box tools={tools} onStop={() => {}} /> };

export const Disabled: Story = {
  render: () => (
    <Box
      disabled
      tools={
        <IconButton color="iconOnly" state="disabled" size="small" iconName="Paperclip" ariaLabel="Attach Files" />
      }
      above={
        <Alert
          variant="inline"
          type="info"
          message="You have used all of today's messages to Acme Agent."
          autoDismiss={false}
        />
      }
    />
  ),
};

// Editing a sent message: Cancel and Save take the send control's place; Enter still saves
export const WithActions: Story = {
  render: () => (
    <Box
      initial="The totals match the sheet."
      actions={
        <Cluster gap="small">
          <Button size="small" type="secondary" state="enabled" label="Cancel" />
          <Button size="small" type="primary" state="enabled" label="Save" />
        </Cluster>
      }
    />
  ),
};

// Dropped and pasted files wait in `above`. The attach button stays, for people who do not drag.
// A live line says what was added: the Composer announces nothing.
function DropBox({ disabled = false }: { disabled?: boolean }) {
  const [files, setFiles] = useState<string[]>([]);
  const [drops, setDrops] = useState(0);
  const [said, setSaid] = useState("");
  const add = (added: File[]) => {
    setFiles((list) => [...list, ...added.map((f) => f.name)]);
    setSaid(added.length === 1 ? `${added[0].name} added` : `${added.length} files added`);
  };
  return (
    <>
      <Box
        disabled={disabled}
        tools={tools}
        spellCheck
        lang="en"
        onDropFiles={(added) => {
          setDrops((n) => n + 1);
          add(added);
        }}
        onPaste={(e) => {
          const pasted = Array.from(e.clipboardData.files);
          if (pasted.length === 0) return; // Text pastes as usual
          e.preventDefault();
          add(pasted);
        }}
        above={
          files.length > 0 ? (
            <Cluster gap="small">
              {files.map((name, i) => (
                <FileChip key={`${name}-${i}`} name={name} onRemove={() => setFiles((list) => list.filter((_, n) => n !== i))} />
              ))}
            </Cluster>
          ) : undefined
        }
      />
      <Paragraph size="caption" tone="secondary">
        <span role="status">{said}</span>
      </Paragraph>
      <output data-testid="drops" hidden>
        {drops}
      </output>
    </>
  );
}

// Drag a file from the desktop onto the box: its border turns dashed. Dropped and pasted files are added.
export const DropAndPaste: Story = { render: () => <DropBox /> };

export const DropProbe: StoryObj<{ disabled: boolean }> = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  args: { disabled: false },
  render: (args) => <DropBox disabled={args.disabled} />,
};

interface ProbeArgs {
  submitOnEnter: boolean;
  canSubmit?: boolean;
  disabled: boolean;
  sending: boolean;
  stop: boolean;
  withActions: boolean;
  takeEnter: boolean;
  withAbove: boolean;
}

// For tests/interactions.spec.ts: counts submits and stops on screen. Its args are set from the URL.
function ProbeBox({ submitOnEnter, canSubmit, disabled, sending, stop, withActions, takeEnter, withAbove }: ProbeArgs) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState("");
  const [submits, setSubmits] = useState(0);
  const [stops, setStops] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const note = (entry: string) => setLog((l) => [...l, entry]);
  // onFocus, onBlur and onSelect, kept apart from the key log; empty until the field is used
  const [events, setEvents] = useState<string[]>([]);
  const noteEvent = (entry: string) => setEvents((l) => [...l, entry]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <Composer
        ref={ref}
        id="probe"
        aria-label="Probe"
        placeholder="Probe"
        value={value}
        onChange={setValue}
        onSubmit={() => {
          setSubmits((n) => n + 1);
          note("submit");
        }}
        canSubmit={canSubmit}
        submitOnEnter={submitOnEnter}
        disabled={disabled}
        sending={sending}
        onStop={stop ? () => setStops((n) => n + 1) : undefined}
        actions={withActions ? <Button size="small" type="primary" state="enabled" label="Save" /> : undefined}
        above={
          withAbove ? (
            <>
              <Paragraph>Acme Agent is reading the sheet.</Paragraph>
              <Menu role="listbox" aria-label="People">
                <MenuItem role="option" size="small" tabIndex={-1} label="Ada Brown" onClick={() => note("picked:Ada")} />
              </Menu>
            </>
          ) : undefined
        }
        onKeyDown={(e) => {
          note(`key:${e.key}`);
          if (takeEnter && e.key === "Enter") e.preventDefault();
        }}
        onFocus={() => noteEvent("focus")}
        onBlur={() => noteEvent("blur")}
        onSelect={(e) => noteEvent(`select:${e.currentTarget.selectionStart}-${e.currentTarget.selectionEnd}`)}
      />
      <Paragraph>
        Submits: <output data-testid="submits">{submits}</output> Stops: <output data-testid="stops">{stops}</output>
      </Paragraph>
      <Paragraph>
        <span data-testid="log">{log.join(" ")}</span>
        <span data-testid="events">{events.join(" ")}</span>
      </Paragraph>
      <Button
        size="small"
        type="secondary"
        state="enabled"
        label="Focus End"
        onClickButton={() => {
          const field = ref.current;
          if (!field) return;
          field.focus();
          field.setSelectionRange(field.value.length, field.value.length);
        }}
      />
    </div>
  );
}

export const Probe: StoryObj<ProbeArgs> = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  args: { submitOnEnter: true, disabled: false, sending: false, stop: false, withActions: false, takeEnter: false, withAbove: false },
  argTypes: { canSubmit: { control: "boolean" } },
  render: (args) => <ProbeBox {...args} />,
};
