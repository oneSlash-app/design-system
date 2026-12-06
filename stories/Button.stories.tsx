import React, { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { ChevronDown, ChevronRight, ExternalLink, Plus, Star } from "lucide-react";
import Button from "../components/button";
import { Stack } from "../components/layout";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  argTypes: {
    size: {
      control: "select",
      options: ["tiny", "small", "medium", "large"],
    },
    loading: { control: "boolean" },
    type: {
      control: "select",
      options: ["primary", "secondary", "tertiary", "textOnly"],
    },
    color: {
      control: "select",
      options: ["default", "danger"],
    },
    state: {
      control: "select",
      options: ["enabled", "hovered", "focused", "disabled", "selected"],
    },
    label: { control: "text" },
    decoIcon: { control: "text" },
    actionIcon: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    size: "medium",
    type: "primary",
    state: "enabled",
    label: "Primary Button",
  },
};

export const Secondary: Story = {
  args: {
    size: "medium",
    type: "secondary",
    state: "enabled",
    label: "Secondary Button",
  },
};

export const Tertiary: Story = {
  args: {
    size: "medium",
    type: "tertiary",
    state: "enabled",
    label: "Tertiary Button",
  },
};

export const WithIcons: Story = {
  args: {
    size: "medium",
    type: "primary",
    state: "enabled",
    label: "With Icons",
    decoIcon: "Star",
    actionIcon: "ChevronRight",
  },
};

export const Disabled: Story = {
  args: {
    size: "medium",
    type: "primary",
    state: "disabled",
    label: "Disabled Button",
  },
};

export const Small: Story = {
  args: {
    size: "small",
    type: "primary",
    state: "enabled",
    label: "Small Button",
  },
};

export const Large: Story = {
  args: {
    size: "large",
    type: "primary",
    state: "enabled",
    label: "Large Button",
  },
};

export const Selected: Story = {
  args: {
    size: "medium",
    type: "primary",
    state: "selected",
    label: "Selected Button",
  },
};

export const DangerPrimary: Story = {
  args: {
    size: "medium",
    type: "primary",
    color: "danger",
    state: "enabled",
    label: "Delete Account",
    decoIcon: "Trash2",
  },
};

export const DangerSecondary: Story = {
  args: {
    size: "medium",
    type: "secondary",
    color: "danger",
    state: "enabled",
    label: "Remove Item",
  },
};

export const DangerTertiary: Story = {
  args: {
    size: "medium",
    type: "tertiary",
    color: "danger",
    state: "enabled",
    label: "Cancel",
  },
};

export const DangerTextOnly: Story = {
  args: {
    size: "medium",
    type: "textOnly",
    color: "danger",
    state: "enabled",
    label: "Delete",
  },
};

export const DangerVariants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
      <Button size="medium" type="primary" color="danger" state="enabled" label="Primary" />
      <Button size="medium" type="secondary" color="danger" state="enabled" label="Secondary" />
      <Button size="medium" type="tertiary" color="danger" state="enabled" label="Tertiary" />
      <Button size="medium" type="textOnly" color="danger" state="enabled" label="Text Only" />
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
      <Button size="large" type="primary" state="enabled" label="Saving" loading />
      <Button size="medium" type="secondary" state="enabled" label="Saving" loading />
      <Button size="small" type="tertiary" state="enabled" label="Saving" loading />
      <Button size="tiny" type="textOnly" state="enabled" label="Saving" loading />
    </div>
  ),
};

// `aria-*`, `data-*`, `id` and `title` reach the <button>, so an app can mark a toggle
export const AriaExpanded: Story = {
  args: {
    size: "medium",
    type: "secondary",
    state: "enabled",
    label: "Filters",
    actionIcon: "ChevronDown",
    id: "filters-trigger",
    title: "Show filters",
    "aria-expanded": false,
    "aria-controls": "filters-panel",
    "data-testid": "filters-trigger",
  },
};

// An icon can be a component or an element instead of a name. A component is sized like a
// named icon and only that icon is bundled. So is an element without a className (what a
// Server Component passes); an element with a className is rendered as given.
export const IconComponents: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
      <Button size="medium" type="primary" state="enabled" label="Component" decoIcon={Star} actionIcon={ChevronRight} />
      <Button size="medium" type="secondary" state="enabled" label="By name" decoIcon="Star" actionIcon="ChevronRight" />
      <Button
        size="medium"
        type="tertiary"
        state="enabled"
        label="Element"
        decoIcon={<span className="w-5 h-5 rounded-full bg-accent-main flex-shrink-0" />}
      />
      <Button size="medium" type="tertiary" state="enabled" label="Icon element" decoIcon={<Star />} actionIcon={<ChevronRight />} />
    </div>
  ),
};

// `href` renders a link with the button's look: next/link for a path, a plain <a> for another site
export const AsLink: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
      <Button size="medium" type="primary" state="enabled" label="Internal link" href="/gallery" />
      <Button size="medium" type="secondary" state="enabled" label="New tab" href="https://example.com" openInNewTab actionIcon={ExternalLink} />
      <Button size="medium" type="tertiary" state="disabled" label="Disabled link" href="/gallery" />
    </div>
  ),
};

// `htmlType="submit"` makes the button submit its form, so Enter in a field submits too
export const Submit: Story = {
  render: () => (
    <form onSubmit={(e) => e.preventDefault()} style={{ display: "flex", gap: "16px", alignItems: "center" }}>
      <Button size="medium" type="primary" state="enabled" label="Save" htmlType="submit" />
      <Button size="medium" type="tertiary" state="enabled" label="Reset" htmlType="reset" />
    </form>
  ),
};

// `fullWidth` fills the container, as a <button> and as a link. A lone label is centered. With an
// action icon the label stays at the start and the icon sits at the far edge. Without it a link
// is as wide as its label, even in a stretching Stack.
export const FullWidth: Story = {
  render: () => (
    <div data-testid="column" style={{ width: "320px" }}>
      <Stack gap="medium">
        <Button size="medium" type="primary" state="enabled" label="Continue" fullWidth />
        <Button size="medium" type="secondary" state="enabled" label="Add item" decoIcon={Plus} fullWidth />
        <Button size="medium" type="tertiary" state="enabled" label="Filters" actionIcon={ChevronDown} fullWidth />
        <Button size="medium" type="primary" state="enabled" label="Link, full width" href="/gallery" fullWidth />
        <Button size="medium" type="primary" state="enabled" label="Link, fits content" href="/gallery" />
      </Stack>
    </div>
  ),
};

// For tests/interactions.spec.ts: the ref reaches the <button> and the link, so focus can be moved to them
function FocusFromOutsideDemo() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  return (
    <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
      <Button ref={buttonRef} size="small" type="secondary" state="enabled" label="Stop" />
      <Button ref={linkRef} size="small" type="tertiary" state="enabled" label="New Project" href="/new" />
      <Button size="small" type="secondary" state="enabled" label="Focus Button" onClickButton={() => buttonRef.current?.focus()} />
      <Button size="small" type="secondary" state="enabled" label="Focus Link" onClickButton={() => linkRef.current?.focus()} />
    </div>
  );
}

export const FocusFromOutside: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <FocusFromOutsideDemo />,
};

// For tests/interactions.spec.ts: a submit Button that stays loading after the first submit,
// so a second press or Enter in the field must not submit again
function SubmitWhileLoadingDemo() {
  const [submits, setSubmits] = useState(0);
  return (
    <form
      style={{ display: "flex", gap: "16px", alignItems: "center" }}
      onSubmit={(e) => {
        e.preventDefault();
        setSubmits((n) => n + 1);
      }}
    >
      <input aria-label="Name" defaultValue="Acme" />
      <Button size="small" type="primary" state="enabled" label="Save" htmlType="submit" loading={submits > 0} />
      <output data-testid="submits">{submits}</output>
    </form>
  );
}

export const SubmitWhileLoading: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <SubmitWhileLoadingDemo />,
};

// Disabled, and still a Tab stop: aria-disabled in place of the disabled attribute, so focus stays on it
export const FocusableWhenDisabled: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
      <Button size="medium" type="primary" state="disabled" focusableWhenDisabled label="Save" />
      <Button size="medium" type="secondary" state="disabled" focusableWhenDisabled label="Save" />
      <Button size="medium" type="primary" state="disabled" label="Save" />
    </div>
  ),
};

// For tests/interactions.spec.ts: Save turns disabled once pressed and keeps focus
function DisableOnPressDemo() {
  const [submits, setSubmits] = useState(0);
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSubmits((n) => n + 1); }} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <input aria-label="Name" defaultValue="Acme" />
      <Button size="small" type="primary" state={submits > 0 ? "disabled" : "enabled"} focusableWhenDisabled label="Save" htmlType="submit" />
      <output data-testid="submits">{submits}</output>
    </form>
  );
}

export const DisableOnPress: Story = {
  // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <DisableOnPressDemo />,
};
