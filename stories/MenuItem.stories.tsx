import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import MenuItem from "../components/menuItem";
import Menu from "../components/menu";
import IconButton from "../components/iconButton";
import ItemList from "../components/itemList";
import { ITEM_DRAG_TYPE } from "../internal/reorder";

const meta: Meta<typeof MenuItem> = {
  title: "Components/MenuItem",
  component: MenuItem,
  argTypes: {
    label: { control: "text" },
    iconName: { control: "text" },
    isSelected: { control: "boolean" },
    size: {
      control: "select",
      options: ["tiny", "small", "medium"],
    },
    iconRight: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof MenuItem>;

export const Default: Story = {
  args: {
    label: "Menu Item",
    iconName: "File",
    isSelected: false,
  },
};

export const Selected: Story = {
  args: {
    label: "Selected Item",
    iconName: "Check",
    isSelected: true,
  },
};

export const WithRightIcon: Story = {
  args: {
    label: "Expandable Item",
    iconName: "Folder",
    iconRight: "ChevronRight",
    isSelected: false,
  },
};

export const WithTag: Story = {
  args: {
    label: "Notifications",
    iconName: "Bell",
    tag: { label: "5", iconName: "Star" },
    isSelected: false,
  },
};

export const WithTagColor: Story = {
  args: {
    label: "New Feature",
    iconName: "Sparkles",
    tag: { label: "New", color: "success" },
    isSelected: false,
  },
};

export const WithUserImage: Story = {
  args: {
    label: "John Doe",
    userHandle: "johndoe",
    userImgUrl: "",
    isSelected: false,
  },
};

export const SmallSize: Story = {
  args: {
    label: "Small Menu Item",
    iconName: "Settings",
    size: "small",
    isSelected: false,
  },
};

export const WithRightAction: Story = {
  args: {
    label: "Removable Item",
    iconName: "File",
    isSelected: false,
    rightAction: <IconButton iconName="X" size="small" color="tertiary" state="enabled" onClick={() => alert('Remove clicked')} />,
  },
};

export const WithCustomIcon: Story = {
  args: {
    label: "Brand Item",
    icon: (
      <svg viewBox="0 0 16 16" className="w-4 h-4 fill-current">
        <rect x="2" y="2" width="12" height="12" rx="3" />
      </svg>
    ),
    size: "small",
    isSelected: false,
  },
};

export const Danger: Story = {
  args: {
    label: "Delete",
    iconName: "Trash2",
    color: "danger",
    isSelected: false,
  },
};

export const SelectedWithTags: Story = {
  render: () => (
    <div style={{ width: 280 }} className="flex flex-col gap-1">
      <MenuItem label="Inbox" iconName="Inbox" isSelected tag={{ label: "3", variant: "textOnly" }} />
      <MenuItem label="Online" iconName="Users" isSelected tag={{ label: "Live", variant: "dot", color: "success" }} />
      <MenuItem label="Drafts" iconName="File" tag={{ label: "3", variant: "textOnly" }} />
      <MenuItem label="Offline" iconName="Users" tag={{ label: "Away", variant: "dot", color: "warning" }} />
    </div>
  ),
};

// level 2 is a place inside a place; level 3 is a place inside a level 2 place. Nothing goes deeper.
export const Levels: Story = {
  render: () => (
    <div style={{ width: 280 }} className="flex flex-col gap-1">
      <MenuItem size="small" iconName="Building2" label="Acme" role="button" aria-expanded iconRight="ChevronDown" />
      <MenuItem size="small" iconName="Folder" label="Website" level={2} />
      <MenuItem size="small" iconName="File" label="Launch checklist" level={3} />
      <MenuItem size="small" iconName="File" label="Pricing page" level={3} href="/pricing" isSelected aria-current="page" />
    </div>
  ),
};

// A disabled row is dimmed and cannot be chosen. A selected one keeps its fill. With href there is no link.
export const Disabled: Story = {
  render: () => (
    <div style={{ width: 280 }} className="flex flex-col gap-1">
      <MenuItem size="small" iconName="Plus" label="Creating…" role="button" disabled />
      <MenuItem size="small" iconName="Inbox" label="Inbox" isSelected disabled tag={{ label: "3", variant: "textOnly" }} />
      <MenuItem size="small" iconName="Globe" label="Website" href="/website" disabled />
      <MenuItem size="small" iconName="Trash2" label="Delete" color="danger" disabled />
      <MenuItem size="small" iconName="Copy" label="Duplicate" />
    </div>
  ),
};

// For tests/interactions.spec.ts: counts how often each row's onClick runs. The link goes to a hash,
// and 'Stay here' cancels its navigation.
function ClickProbeRows() {
  const [counts, setCounts] = React.useState({ link: 0, stay: 0, row: 0, off: 0 });
  const count = (key: keyof typeof counts) => setCounts((c) => ({ ...c, [key]: c[key] + 1 }));
  return (
    <div style={{ width: 280 }} className="flex flex-col gap-1">
      <MenuItem size="small" label="Profile" href="#profile" onClick={() => count("link")} />
      <MenuItem
        size="small"
        label="Stay here"
        href="#stay"
        onClick={(e: React.MouseEvent) => {
          e.preventDefault();
          count("stay");
        }}
      />
      <MenuItem size="small" label="Rename" onClick={() => count("row")} />
      <MenuItem size="small" label="Creating" href="#creating" disabled onClick={() => count("off")} />
      <output>{`link ${counts.link}, stay ${counts.stay}, row ${counts.row}, disabled ${counts.off}`}</output>
    </div>
  );
}

export const ClickProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <ClickProbeRows />,
};

// For tests/interactions.spec.ts only: a navigable Menu's keys skip a disabled row
export const NavigableDisabledProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Menu navigable aria-label="Row actions" width="240px">
      <MenuItem size="small" label="Open" role="menuitem" />
      <MenuItem size="small" label="Rename" role="menuitem" disabled />
      <MenuItem size="small" label="Delete" role="menuitem" />
    </Menu>
  ),
};

const dropRows = [
  { id: "budget", label: "Budget review" },
  { id: "hiring", label: "Hiring plan" },
  { id: "launch", label: "Launch checklist" },
];

function DropRows({ probe = false }: { probe?: boolean }) {
  const [moved, setMoved] = React.useState<string[]>([]);
  const [calls, setCalls] = React.useState(0);
  const [last, setLast] = React.useState("none");
  const drop = (folder: string) => (id: string) => {
    setCalls((n) => n + 1);
    setLast(`${id} to ${folder}`);
    setMoved((now) => [...now, id]);
  };
  const rows = dropRows.filter((row) => !moved.includes(row.id));
  return (
    <div className="flex gap-6 p-4">
      <div style={{ width: 240 }}>
        <ItemList id="tasks" aria-label="Tasks" items={rows} onSelect={() => {}} draggable />
      </div>
      <div style={{ width: 240 }} className="flex flex-col gap-1">
        <MenuItem id="folder-archive" size="small" iconName="Folder" label="Archive" role="button" onClick={() => {}} onDropItem={drop("Archive")} />
        <MenuItem id="folder-website" size="small" iconName="Folder" label="Website" role="button" onClick={() => {}} onDropItem={drop("Website")} />
        <MenuItem id="folder-locked" size="small" iconName="Folder" label="Locked" role="button" disabled onDropItem={drop("Locked")} />
        <MenuItem id="folder-plans" size="small" iconName="Folder" label="Plans" href="#plans" onDropItem={drop("Plans")} />
        {probe && (
          <>
            <output>{`Calls: ${calls}`}</output>
            <output>{`Last: ${last}`}</output>
          </>
        )}
      </div>
    </div>
  );
}

// A row dragged out of a draggable ItemList can be dropped on a MenuItem with onDropItem. While it is over the row, the row takes the selected fill and a 2px outline.
export const DropTarget: Story = {
  render: () => <DropRows />,
};

// The drop state, held for the snapshot: a list row is over 'Website'. The row takes the selected fill, and a 2px
// outline sits around it, off the fill, so it shows on the page in every theme. A real drag shows the same.
export const DropTargetOver: Story = {
  render: () => <DropRows />,
  play: async ({ canvasElement }) => {
    const data = new DataTransfer();
    data.setData(ITEM_DRAG_TYPE, "budget");
    canvasElement.querySelector("#folder-website")?.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true, dataTransfer: data }));
  },
};

// For tests/interactions.spec.ts only: counts the drops on four rows, one of them disabled and one a link.
export const DropTargetProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <DropRows probe />,
};
