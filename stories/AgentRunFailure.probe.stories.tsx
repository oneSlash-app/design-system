import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import AgentRunFailureStepFailed from "../cases/agent-run-failure/step-failed";

const meta: Meta<typeof AgentRunFailureStepFailed> = {
  title: "AgentRunFailure",
  component: AgentRunFailureStepFailed,
};

export default meta;
type Story = StoryObj<typeof AgentRunFailureStepFailed>;

// For tests/interactions.spec.ts only: the run starts at step 1 and fails at step 3, so focus moves when it stops
export const StepFailedProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <AgentRunFailureStepFailed live />,
};
