import React, { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import RadioGroup from "../components/radioGroup";

const meta: Meta<typeof RadioGroup> = {
  title: "Components/RadioGroup",
  component: RadioGroup,
  argTypes: {
    direction: {
      control: "select",
      options: ["horizontal", "vertical"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof RadioGroup>;

const RadioGroupWrapper = (args: any) => {
  const [selected, setSelected] = useState(args.selectedValue || "option1");
  return (
    <RadioGroup
      {...args}
      selectedValue={selected}
      onChange={setSelected}
    />
  );
};

export const Vertical: Story = {
  render: (args) => <RadioGroupWrapper {...args} />,
  args: {
    options: [
      { label: "Option 1", value: "option1" },
      { label: "Option 2", value: "option2" },
      { label: "Option 3", value: "option3" },
    ],
    selectedValue: "option1",
    direction: "vertical",
  },
};

export const Horizontal: Story = {
  render: (args) => <RadioGroupWrapper {...args} />,
  args: {
    options: [
      { label: "Small", value: "small" },
      { label: "Medium", value: "medium" },
      { label: "Large", value: "large" },
    ],
    selectedValue: "medium",
    direction: "horizontal",
  },
};

export const PaymentOptions: Story = {
  render: (args) => <RadioGroupWrapper {...args} />,
  args: {
    options: [
      { label: "Credit Card", value: "credit" },
      { label: "PayPal", value: "paypal" },
      { label: "Bank Transfer", value: "bank" },
    ],
    selectedValue: "credit",
    direction: "vertical",
  },
};

// A group with no visible heading still needs a name for a screen reader.
export const Labelled: Story = {
  render: (args) => <RadioGroupWrapper {...args} />,
  args: {
    "aria-label": "Category",
    options: [
      { label: "Work", value: "work" },
      { label: "Personal", value: "personal" },
      { label: "Other", value: "other" },
    ],
    selectedValue: "work",
    direction: "vertical",
  },
};

// Each option is a bordered card that is the radio's label. The selected card has the accent border.
export const Cards: Story = {
  render: (args) => <RadioGroupWrapper {...args} />,
  args: {
    "aria-label": "Plan",
    variant: "card",
    options: [
      { label: "Starter", secondLabel: "For one person", value: "starter" },
      { label: "Team", secondLabel: "Shared workspace and agents", value: "team", badge: "Recommended" },
      { label: "Enterprise", secondLabel: "Talk to us", value: "enterprise", disabled: true },
    ],
    selectedValue: "team",
  },
};

// Keyboard focus on the selected card (where Tab lands): a ring just outside the card, and the accent border stays. The radio mark keeps its outline.
export const CardFocused: Story = {
  render: (args) => {
    const Focused = () => {
      const ref = useRef<HTMLDivElement>(null);
      useEffect(() => {
        ref.current?.querySelector<HTMLInputElement>('input[value="team"]')?.focus();
      }, []);
      return (
        <div ref={ref}>
          <RadioGroupWrapper {...args} />
        </div>
      );
    };
    return <Focused />;
  },
  args: {
    "aria-label": "Plan",
    variant: "card",
    options: [
      { label: "Starter", secondLabel: "For one person", value: "starter" },
      { label: "Team", secondLabel: "Shared workspace and agents", value: "team", badge: "Recommended" },
    ],
    selectedValue: "team",
  },
};
