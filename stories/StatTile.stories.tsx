import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import StatTile from "../components/statTile";
import { Grid } from "../components/layout";
import AppShell from "../components/appShell";
import SidePane from "../components/sidePane";
import Navigation, { NavigationGroup } from "../components/navigation";
import MenuItem from "../components/menuItem";
import Paragraph from "../components/paragraph";

const meta: Meta<typeof StatTile> = {
  title: "Components/StatTile",
  component: StatTile,
  argTypes: {
    label: { control: "text" },
    value: { control: "number" },
    format: { control: "select", options: ["count", "money", "percent", "bytes", "duration"] },
    currency: { control: "text" },
    unit: { control: "text" },
    previous: { control: "number" },
    period: { control: "select", options: ["day", "week", "month", "quarter", "year"] },
    caption: { control: "text" },
    loading: { control: "boolean" },
    size: { control: "select", options: ["default", "large"] },
  },
  // A story that is a whole page sets `parameters.bleed` and gets no frame
  decorators: [(Story, { parameters }) => (parameters.bleed ? <Story /> : <div style={{ maxWidth: 720, padding: 16 }}><Story /></div>)],
};

export default meta;
type Story = StoryObj<typeof StatTile>;

export const Default: Story = {
  args: { id: "stattile-default", label: "Responses", value: 1240, previous: 1100, unit: "responses" },
};

// A row of tiles is a compact Grid: four across, two on a phone
export const Row: Story = {
  render: () => (
    <Grid compact columns={4}>
      <StatTile id="stattile-row-responses" label="Responses" value={12400} previous={11000} />
      <StatTile id="stattile-row-revenue" label="Revenue" value={8420.5} format="money" previous={9100} />
      <StatTile id="stattile-row-rate" label="Completion rate" value={0.62} format="percent" previous={0.62} />
      <StatTile id="stattile-row-storage" label="Storage" value={1288490188} format="bytes" caption="of 5 GB" />
    </Grid>
  ),
};

// Four tiles at the widest numbers, shot at 375px: two across, no sideways scroll
export const RowPhone: Story = {
  tags: ["phone"],
  render: () => (
    <Grid compact columns={4}>
      <StatTile id="stattile-phone-revenue" label="Revenue" value={9999999} format="money" previous={9000000} />
      <StatTile id="stattile-phone-responses" label="Responses" value={1234567} previous={1000000} />
      <StatTile id="stattile-phone-price" label="Average order" value={9999.99} format="money" previous={9000} />
      <StatTile id="stattile-phone-latency" label="Average time" value={4170000} format="duration" />
    </Grid>
  ),
};

// Loading, no data, a new count (previous was 0) and a huge number
export const States: Story = {
  render: () => (
    <Grid compact columns={4}>
      <StatTile id="stattile-states-loading" label="Responses" value={null} loading />
      <StatTile id="stattile-states-nodata" label="Revenue" value={null} format="money" caption="Starts after the first order" />
      <StatTile id="stattile-states-new" label="New signups" value={40} previous={0} />
      <StatTile id="stattile-states-huge" label="Events" value={1234567} previous={900000} unit="events" />
    </Grid>
  ),
};

export const Large: Story = {
  args: { id: "stattile-large", label: "Monthly revenue", value: 48210, format: "money", previous: 44000, period: "month", size: "large", caption: "7 of 8 seats used" },
};

// A percent tile says its change in points: 12% against 9% is 'Up 3 pts', not 'Up 33%'
export const Percent: Story = {
  args: { id: "stattile-percent", label: "Open rate", value: 0.12, format: "percent", previous: 0.09 },
};

// Four tiles at their widest values inside an AppShell. Shot at 768px (the "tablet" tag).
// The probe arg `pane` opens a SidePane, which tests/interactions.spec.ts uses at 1280px.
function InAppShellBox({ pane }: { pane: boolean }) {
  const [navOpen, setNavOpen] = useState(false);
  const [paneOpen, setPaneOpen] = useState(pane);
  return (
    <div>
      <AppShell
        title="Overview"
        navOpen={navOpen}
        onNavOpenChange={setNavOpen}
        sidebar={
          <Navigation aria-label="Main">
            <NavigationGroup label="Reports">
              <MenuItem size="small" iconName="LayoutDashboard" label="Overview" isSelected aria-current="page" />
              <MenuItem size="small" iconName="Users" label="People" />
            </NavigationGroup>
          </Navigation>
        }
        pane={paneOpen && <SidePane title="Notes" onClose={() => setPaneOpen(false)}><Paragraph>Numbers update every hour.</Paragraph></SidePane>}
      >
        <Grid compact columns={4} from="lg">
          <StatTile id="stattile-shell-revenue" label="Revenue" value={12400} format="money" previous={11000} />
          <StatTile id="stattile-shell-responses" label="Responses" value={1234567} previous={1000000} />
          <StatTile id="stattile-shell-time" label="Average time" value={8_640_000} format="duration" previous={9_200_000} />
          <StatTile id="stattile-shell-storage" label="Storage" value={1288490188} format="bytes" caption="of 5 GB" />
        </Grid>
      </AppShell>
    </div>
  );
}

export const InAppShell: StoryObj<{ pane: boolean }> = {
  tags: ["tablet"],
  parameters: { layout: "fullscreen", bleed: true },
  argTypes: { pane: { control: "boolean" } },
  args: { pane: false },
  render: ({ pane }) => <InAppShellBox pane={pane} />,
};
