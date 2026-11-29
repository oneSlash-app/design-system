import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import BarChart, { type BarChartPoint } from "../components/barChart";

const meta: Meta<typeof BarChart> = {
  title: "Components/BarChart",
  component: BarChart,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "640px" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof BarChart>;

const week: BarChartPoint[] = [
  { label: "Nov 10", value: 40 },
  { label: "Nov 11", value: 52 },
  { label: "Nov 12", value: 47 },
  { label: "Nov 13", value: 61 },
  { label: "Nov 14", value: 58 },
  { label: "Nov 15", value: 66 },
  { label: "Nov 16", value: 72 },
];

// Oct 18 to Nov 16, 2026. Oct 25 and Nov 8 have no data.
const monthValues = [
  31, 28, 35, 40, 38, 22, 19, null, 36, 41, 39, 44, 30, 26, 37, 45, 43, 48, 51, 33, 29, null, 49, 52, 47, 61, 58, 66, 72, 54,
];
const month: BarChartPoint[] = monthValues.map((value, i) => {
  const day = new Date(Date.UTC(2026, 9, 18 + i));
  const label = `${day.toLocaleString("en-US", { month: "short", timeZone: "UTC" })} ${day.getUTCDate()}`;
  return { label, value };
});

export const Week: Story = {
  render: () => (
    <BarChart
      id="week"
      title="Comments this week"
      summary="Comments rose from 40 on Nov 10 to 72 on Nov 16."
      data={week}
      unit="comments"
    />
  ),
};

export const Month: Story = {
  tags: ["shell"],
  render: () => (
    <BarChart
      id="month"
      title="Comments this month"
      summary="Comments grew from about 30 a day in late October to 54 on Nov 16. Oct 25 and Nov 8 have no data."
      data={month}
      unit="comments"
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <BarChart
      id="empty"
      title="Comments this week"
      summary="No comments were counted this week."
      data={week.map((d) => ({ ...d, value: null }))}
      unit="comments"
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <BarChart id="loading" title="Comments this week" summary="Comments per day, Nov 10 to Nov 16." data={[]} unit="comments" loading />
  ),
};

// The plot has focus and ArrowLeft has highlighted the last bar
export const Highlighted: Story = {
  render: () => (
    <BarChart
      id="highlighted"
      title="Comments this week"
      summary="Comments rose from 40 on Nov 10 to 72 on Nov 16."
      data={week}
      unit="comments"
    />
  ),
  play: async ({ canvasElement }) => {
    const plot = canvasElement.querySelector<HTMLElement>("#highlighted [role='group']");
    plot?.focus();
    plot?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
  },
};
