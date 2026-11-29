import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Tab from "../components/tab";
import TabsContainer from "../components/tabsContainer";
import TabPanel from "../components/tabPanel";
import Paragraph from "../components/paragraph";

const meta: Meta<typeof TabPanel> = {
  title: "Components/TabPanel",
  component: TabPanel,
  decorators: [(Story) => <div style={{ width: 480, maxWidth: "100%" }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof TabPanel>;

const views = ["Channels", "Tasks", "Notes", "Files", "Agent"];

function Tabs({ count }: { count: number }) {
  const [selected, setSelected] = useState(0);
  const list = views.slice(0, count);
  return (
    <>
      <TabsContainer aria-label="Views">
        {list.map((v, i) => (
          <Tab key={v} id={`demo-tab-${i}`} controls={`demo-panel-${i}`} label={v} isSelected={i === selected} onClickTab={() => setSelected(i)} />
        ))}
      </TabsContainer>
      {list.map((v, i) => (
        <TabPanel key={v} id={`demo-panel-${i}`} labelledBy={`demo-tab-${i}`} selected={i === selected}>
          <Paragraph>The panel for {v}.</Paragraph>
        </TabPanel>
      ))}
    </>
  );
}

export const Default: Story = { render: () => <Tabs count={3} /> };

// For tests/interactions.spec.ts only: five tabs, which are wider than a phone, so the row scrolls inside itself
export const FiveTabs: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Tabs count={5} />,
};
