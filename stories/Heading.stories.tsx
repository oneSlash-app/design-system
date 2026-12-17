import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Heading from "../components/heading";
import Button from "../components/button";

const meta: Meta<typeof Heading> = {
  title: "Components/Heading",
  component: Heading,
};

export default meta;
type Story = StoryObj<typeof Heading>;

// `level` is the element in the page's outline; `size` is how large it looks
export const Level1: Story = {
  args: { level: 1, size: "h4", children: "Account settings" },
};

function RefProbeView() {
  const ref = React.useRef<HTMLHeadingElement>(null);
  return (
    <div>
      <Button size="medium" type="primary" state="enabled" label="Go to step" onClickButton={() => ref.current?.focus({ preventScroll: true })} />
      <Heading level={2} tabIndex={-1} ref={ref} className="outline-none">
        Step two
      </Heading>
      <Button size="medium" type="secondary" state="enabled" label="After" />
    </div>
  );
}

// For tests/interactions.spec.ts only: a button moves focus to the heading through its ref
export const RefProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <RefProbeView />,
};

// `size="subtitle2"` is the smallest heading. The element still follows `level`.
export const Subtitle2: Story = {
  args: { level: 4, size: "subtitle2", children: "Notification rules" },
};

// `size` runs from h1 (96px) down to subtitle2. A size does not step down on a phone: use the part that owns the heading (`Hero`, `PageHeader`) for that.
export const SizeH1: Story = {
  args: { level: 2, size: "h1", children: "Acme" },
};

export const SizeH2: Story = {
  args: { level: 2, size: "h2", children: "Acme" },
};

export const SizeH3: Story = {
  args: { level: 2, size: "h3", children: "Acme" },
};
