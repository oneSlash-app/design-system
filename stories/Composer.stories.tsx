import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Composer from "../components/composer";
import IconButton from "../components/iconButton";
import Tag from "../components/tag";
import Alert from "../components/alert";
import Button from "../components/button";
import { Cluster } from "../components/layout";

const meta: Meta<typeof Composer> = {
  title: "Components/Composer",
  component: Composer,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "560px" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Composer>;

type Props = Omit<React.ComponentProps<typeof Composer>, "id" | "value" | "onChange" | "onSubmit" | "aria-label">;

// The caller owns the value and clears it once the message is taken
function Box({ initial = "", ...props }: Props & { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <Composer
      id="story-composer"
      aria-label="Message Acme Agent"
      placeholder="Message Acme Agent"
      value={value}
      onChange={setValue}
      onSubmit={() => setValue("")}
      {...props}
    />
  );
}

const tools = (
  <>
    <IconButton color="iconOnly" state="enabled" size="small" iconName="Paperclip" ariaLabel="Attach Files" />
    <IconButton color="iconOnly" state="enabled" size="small" iconName="AtSign" ariaLabel="Mention" />
  </>
);

export const Empty: Story = { render: () => <Box /> };

export const WithText: Story = {
  render: () => <Box initial={"Can you check the numbers in the Q3 plan?\nThe March rows look off."} />,
};

export const WithTools: Story = { render: () => <Box tools={tools} initial="Here is the sheet." /> };

export const WithAttachments: Story = {
  render: () => (
    <Box
      tools={tools}
      initial="Both files are attached."
      above={
        <Cluster gap="small">
          <Tag variant="contained" size="medium" label="q3-plan.xlsx" iconName="FileSpreadsheet" />
          <Tag variant="contained" size="medium" label="notes.pdf" iconName="FileText" />
        </Cluster>
      }
    />
  ),
};

export const Stop: Story = { render: () => <Box tools={tools} onStop={() => {}} /> };

export const Disabled: Story = {
  render: () => (
    <Box
      disabled
      tools={
        <IconButton color="iconOnly" state="disabled" size="small" iconName="Paperclip" ariaLabel="Attach Files" />
      }
      above={
        <Alert
          variant="inline"
          type="info"
          message="You have used all of today's messages to Acme Agent."
          autoDismiss={false}
        />
      }
    />
  ),
};

// Editing a sent message: Cancel and Save take the send control's place; Enter still saves
export const WithActions: Story = {
  render: () => (
    <Box
      initial="The totals match the sheet."
      actions={
        <Cluster gap="small">
          <Button size="small" type="secondary" state="enabled" label="Cancel" />
          <Button size="small" type="primary" state="enabled" label="Save" />
        </Cluster>
      }
    />
  ),
};
