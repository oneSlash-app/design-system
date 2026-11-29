import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import EmojiPicker from "../components/emojiPicker";
import IconButton from "../components/iconButton";
import Popover from "../components/popover";
import Paragraph from "../components/paragraph";
import { Cluster } from "../components/layout";
import type { EmojiEntry } from "../internal/emoji";

const meta: Meta<typeof EmojiPicker> = {
  title: "Components/EmojiPicker",
  component: EmojiPicker,
};

export default meta;
type Story = StoryObj<typeof EmojiPicker>;

// An 'Add reaction' button opens the picker in a Popover; a pick closes it and focus returns to the button.
// The line beside it counts the picks.
function ReactionBox() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [picks, setPicks] = useState<EmojiEntry[]>([]);
  const last = picks[picks.length - 1];
  return (
    <Cluster gap="small">
      <IconButton
        id="add-reaction"
        color="iconOnly"
        state={open ? "selected" : "enabled"}
        size="medium"
        iconName="SmilePlus"
        ariaLabel="Add reaction"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e: { currentTarget: HTMLElement }) => {
          setAnchor(e.currentTarget);
          setOpen(!open);
        }}
      />
      <Paragraph>
        Picks: <span data-testid="picks">{picks.length}</span>. Last: <span data-testid="last">{last ? last.name : "none"}</span>
      </Paragraph>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <EmojiPicker
          id="reaction"
          selected={["👍"]}
          onPick={(emoji) => {
            setPicks((p) => [...p, emoji]);
            setOpen(false);
          }}
        />
      </Popover>
    </Cluster>
  );
}

// The play opens the picker, so the shots show it open (also at 375px)
export const InPopover: Story = {
  tags: ["shell"],
  render: () => <ReactionBox />,
  play: async ({ canvasElement }) => {
    (canvasElement.querySelector("#add-reaction") as HTMLButtonElement | null)?.click();
  },
};
