import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Button from "../components/button";
import { Cluster, Stack } from "../components/layout";
import Pager from "../components/pager";
import Surface from "../components/surface";

const meta: Meta<typeof Pager> = {
  title: "Components/Pager",
  component: Pager,
};

export default meta;
type Story = StoryObj<typeof Pager>;

const months = ["October", "November", "December"];

// The Buttons are outside the Pager, so they stay still
export const Default: Story = {
  render: () => {
    const [index, setIndex] = useState(0);
    return (
      <div style={{ maxWidth: 480 }}>
        <Stack gap="medium">
          <Cluster>
            <Button size="medium" type="secondary" state={index === 0 ? "disabled" : "enabled"} label="Previous" onClickButton={() => setIndex(index - 1)} />
            <Button size="medium" type="secondary" state={index === 2 ? "disabled" : "enabled"} label="Next" onClickButton={() => setIndex(index + 1)} />
          </Cluster>
          <Pager index={index} onIndexChange={setIndex} count={3} getLabel={(i) => months[i]} renderPage={(i) => <Surface>{months[i]}</Surface>} />
        </Stack>
      </div>
    );
  },
};
