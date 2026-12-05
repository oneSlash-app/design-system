import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SiteHeaderLinks from "../cases/site-header/links";

const meta: Meta<typeof SiteHeaderLinks> = {
  title: "SiteHeaderCase",
  component: SiteHeaderLinks,
};

export default meta;
type Story = StoryObj<typeof SiteHeaderLinks>;

// For tests/interactions.spec.ts only: a visitor who is logged in sees 'Open App' in place of 'Log In' and 'Sign Up'
export const LoggedInProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  parameters: { layout: "fullscreen" },
  render: () => <SiteHeaderLinks loggedIn />,
};
