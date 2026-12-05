import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import ProductDemoScripted from "../cases/product-demo/scripted";

const meta: Meta<typeof ProductDemoScripted> = {
  title: "ProductDemo",
  component: ProductDemoScripted,
};

export default meta;
type Story = StoryObj<typeof ProductDemoScripted>;

// For tests/interactions.spec.ts only: plays on open as a real site does, unless the visitor asks for reduced motion
export const ScriptedProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <ProductDemoScripted autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches} />,
};
