import React, { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import AvatarStack from "../components/avatarStack";
import Popover from "../components/popover";
import List from "../components/list";
import { Stack } from "../components/layout";

const meta: Meta<typeof AvatarStack> = {
  title: "Components/AvatarStack",
  component: AvatarStack,
};

export default meta;
type Story = StoryObj<typeof AvatarStack>;

const everyone = [
  { name: "Dana Lee" },
  { name: "Ben Carter" },
  { name: "Omar Reyes" },
  { name: "Mia Park" },
  { name: "Leo Grant" },
  { name: "Ana Silva" },
  { name: "Sam Ortiz" },
  { name: "Ivy Chen" },
  { name: "Noah Webb" },
];

export const Sizes: Story = {
  render: () => (
    <Stack gap="large" align="start">
      {[24, 32].map((size) => (
        <Stack key={size} gap="medium" align="start">
          {[1, 3, 4, 9].map((n) => (
            <AvatarStack key={n} people={everyone.slice(0, n)} size={size} />
          ))}
        </Stack>
      ))}
    </Stack>
  ),
};

function PopoverBox() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  return (
    <div style={{ paddingBottom: "220px" }}>
      <AvatarStack
        people={everyone.slice(0, 6)}
        onClick={(event) => {
          triggerRef.current = event.currentTarget;
          setAnchor(anchor ? null : event.currentTarget);
        }}
      />
      <Popover open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} returnFocus>
        <div style={{ padding: "12px 16px" }}>
          <List items={everyone.slice(0, 6).map((p) => p.name)} />
        </div>
      </Popover>
    </div>
  );
}

export const WithPopover: Story = {
  render: () => <PopoverBox />,
};

// `grayscale` greys the letter circles
export const Grayscale: Story = {
  args: { people: everyone.slice(0, 6), grayscale: true },
};
