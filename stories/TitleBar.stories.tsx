import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import TitleBar from "../components/titleBar";
import Button from "../components/button";
import IconButton from "../components/iconButton";
import Tooltip from "../components/tooltip";
import Tag from "../components/tag";
import AvatarStack from "../components/avatarStack";

const meta: Meta<typeof TitleBar> = {
  title: "Components/TitleBar",
  component: TitleBar,
};

export default meta;
type Story = StoryObj<typeof TitleBar>;

const more = <IconButton color="iconOnly" state="enabled" size="medium" iconName="MoreHorizontal" ariaLabel="More" aria-haspopup="menu" />;
const newTask = <Button size="medium" type="primary" state="enabled" label="New Task" decoIcon="Plus" />;

// A page's own actions: the primary Button, icon buttons with Tooltips, More last. Below md
// phoneActions keep the primary and fold the rest into More. A sub-page has Back, and a long title wraps.
// Also shot at 375px by tests/stories.spec.ts (the "shell" tag).
export const Actions: Story = {
  tags: ["shell"],
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px", maxWidth: 880 }}>
      <TitleBar
        title="Website"
        actions={
          <>
            {newTask}
            <Tooltip title="Search">
              <IconButton color="iconOnly" state="enabled" size="medium" iconName="Search" ariaLabel="Search" />
            </Tooltip>
            <Tooltip title="Filter">
              <IconButton color="iconOnly" state="enabled" size="medium" iconName="Filter" ariaLabel="Filter" />
            </Tooltip>
            {more}
          </>
        }
        phoneActions={
          <>
            {newTask}
            {more}
          </>
        }
      />
      <TitleBar
        title="Move the sign-up form above the pricing table on the home page"
        back={<Button size="small" type="tertiary" state="enabled" label="Back to Website" decoIcon="ChevronLeft" />}
        actions={more}
      />
    </div>
  ),
};

// A wide control (a range switch) under the title below md, beside it from md up. Also shot at 375px (the "shell" tag).
export const ActionsBelow: Story = {
  tags: ["shell"],
  render: () => (
    <div style={{ maxWidth: 880 }}>
      <TitleBar title="Dashboard" actionsBelow actions={<Button size="small" type="secondary" state="enabled" label="Last quarter" />} />
    </div>
  ),
};

// One line under the title for the status, the people and a fact. It wraps under the title at every width. Also shot at 375px (the "shell" tag).
export const WithMeta: Story = {
  tags: ["shell"],
  render: () => (
    <div style={{ maxWidth: 880 }}>
      <TitleBar
        title="Launch checklist"
        level={2}
        actions={more}
        meta={
          <>
            <Tag variant="dot" size="small" label="In progress" />
            <AvatarStack
              size={24}
              max={4}
              people={[{ name: "Dana Lee" }, { name: "Ben Carter" }, { name: "Omar Reyes" }, { name: "Mia Park" }, { name: "Leo Grant" }, { name: "Ana Silva" }]}
            />
            <span>Due Nov 20, 2026</span>
          </>
        }
      />
    </div>
  ),
};

// actionsWrap follows the column, not the window: in the narrow column the actions take their own line,
// because beside them the title would have less than 15rem. In the wide one they stay on the title's line.
export const ActionsWrap: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
      {[360, 720].map((width) => (
        <div key={width} style={{ width }} className="border border-misc-divider p-2">
          <TitleBar
            title="Launch checklist"
            level={2}
            actionsWrap
            meta={<span>Due Nov 20, 2026</span>}
            actions={
              <>
                <Button size="small" type="secondary" state="enabled" label="In progress" />
                <Button size="small" type="primary" state="enabled" label="Share" />
                {more}
              </>
            }
          />
        </div>
      ))}
    </div>
  ),
};
