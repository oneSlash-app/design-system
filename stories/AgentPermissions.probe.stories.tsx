import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import AgentPermissionsLevels from "../cases/agent-permissions/levels";
import AgentPermissionsPerTool from "../cases/agent-permissions/per-tool";

const meta: Meta<typeof AgentPermissionsLevels> = {
  title: "AgentPermissions",
  component: AgentPermissionsLevels,
};

export default meta;
type Story = StoryObj<typeof AgentPermissionsLevels>;

// For tests/interactions.spec.ts only: a member's view, who cannot change the settings
export const LevelsMemberProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <AgentPermissionsLevels canChange={false} />,
};

// For tests/interactions.spec.ts only: a member's view, who cannot change the tools
export const PerToolMemberProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <AgentPermissionsPerTool canChange={false} />,
};
