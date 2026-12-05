import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SignupFromSiteWithPlan from "../cases/signup-from-site/with-plan";

const meta: Meta<typeof SignupFromSiteWithPlan> = {
  title: "SignupFromSite",
  component: SignupFromSiteWithPlan,
};

export default meta;
type Story = StoryObj<typeof SignupFromSiteWithPlan>;

// For tests/interactions.spec.ts only: an address with a plan the app does not know
export const UnknownPlanProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <SignupFromSiteWithPlan plan="enterprise" />,
};

// For tests/interactions.spec.ts only: the first request fails, so the picked plan can be seen to stay
export const FailOnceProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <SignupFromSiteWithPlan failOnce />,
};
