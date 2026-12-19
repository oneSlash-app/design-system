import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Button from "../components/button";
import Heading from "../components/heading";
import { Grid, Stack } from "../components/layout";
import OpenFrom from "../components/openFrom";
import Paragraph from "../components/paragraph";

const meta: Meta<typeof OpenFrom> = {
  title: "Components/OpenFrom",
  component: OpenFrom,
};

export default meta;
type Story = StoryObj<typeof OpenFrom>;

const names = ["Atlas", "Front Desk", "Field Notes", "Night Shift"];

// Each item is marked with `data-open-id`. The page grows out of it and closes back into it.
export const Default: Story = {
  render: () => {
    const [openId, setOpenId] = useState<string | null>(null);
    return (
      <OpenFrom
        openId={openId}
        list={
          <Grid columns={2}>
            {names.map((name) => (
              <div key={name} data-open-id={name}>
                <Button size="large" type="secondary" state="enabled" label={name} onClickButton={() => setOpenId(name)} />
              </div>
            ))}
          </Grid>
        }
        page={openId && (
          <Stack gap="medium">
            <div><Button size="medium" type="secondary" state="enabled" label="All Projects" onClickButton={() => setOpenId(null)} /></div>
            <Heading level={2}>{openId}</Heading>
            <Paragraph>The page of {openId}.</Paragraph>
          </Stack>
        )}
      />
    );
  },
};
