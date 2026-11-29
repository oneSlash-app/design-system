import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import OnboardingSteps from "../cases/onboarding/steps";

const meta: Meta<typeof OnboardingSteps> = {
  title: "Onboarding",
  component: OnboardingSteps,
};

export default meta;
type Story = StoryObj<typeof OnboardingSteps>;

// For tests/interactions.spec.ts only: the workspace request fails once, then goes through
export const StepsProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <OnboardingSteps failOn="workspace" />,
};
