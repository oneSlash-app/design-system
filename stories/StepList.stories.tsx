import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import StepList from "../components/stepList";

const meta: Meta<typeof StepList> = {
  title: "Components/StepList",
  component: StepList,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "400px" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof StepList>;

export const Progress: Story = {
  render: () => (
    <StepList
      aria-label="Acme Agent progress"
      steps={[
        { label: "Read the file", status: "done" },
        { label: "Find the failing test", status: "done" },
        { label: "Edit the code", status: "running", detail: "src/billing.ts" },
        { label: "Run the tests" },
        { label: "Write a summary" },
      ]}
    />
  ),
};

export const Plan: Story = {
  render: () => (
    <StepList
      numbered
      aria-label="Plan"
      steps={[
        { label: "Back up the project" },
        { label: "Update the billing code", detail: "Changes 3 files" },
        { label: "Run the tests" },
      ]}
    />
  ),
};

export const Ended: Story = {
  render: () => (
    <StepList
      aria-label="Import"
      steps={[
        { label: "Read the file", status: "done" },
        { label: "Check the rows", status: "failed", detail: "Row 12 has no email address" },
        { label: "Save the people", status: "cancelled" },
      ]}
    />
  ),
};
