import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import TableContainer from "../components/tableContainer";
import TableHeader from "../components/tableHeader";
import TableHeaderCell from "../components/tableHeaderCell";
import TableRow from "../components/tableRow";
import TableCell from "../components/tableCell";
import Button from "../components/button";
import Link from "../components/link";
import Surface from "../components/surface";
import Icon from "../components/icon";
import Heading from "../components/heading";
import Paragraph from "../components/paragraph";
import { Cluster, Stack } from "../components/layout";
import { FileText, Users } from "lucide-react";

const meta: Meta<typeof TableContainer> = {
  title: "Components/Table",
  component: TableContainer,
};

export default meta;
type Story = StoryObj<typeof TableContainer>;

export const Default: Story = {
  render: () => (
    <TableContainer>
      <TableHeader>
        <TableRow>
          <TableHeaderCell width="200px">Name</TableHeaderCell>
          <TableHeaderCell width="150px">Status</TableHeaderCell>
          <TableHeaderCell width="150px" align="right">Amount</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableRow>
        <TableCell width="200px">John Doe</TableCell>
        <TableCell width="150px">Active</TableCell>
        <TableCell width="150px" align="right">$1,234.00</TableCell>
      </TableRow>
      <TableRow>
        <TableCell width="200px">Jane Smith</TableCell>
        <TableCell width="150px">Pending</TableCell>
        <TableCell width="150px" align="right">$567.89</TableCell>
      </TableRow>
      <TableRow>
        <TableCell width="200px">Bob Johnson</TableCell>
        <TableCell width="150px">Inactive</TableCell>
        <TableCell width="150px" align="right">$0.00</TableCell>
      </TableRow>
    </TableContainer>
  ),
};

export const FlexibleWidth: Story = {
  render: () => (
    <TableContainer>
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Description</TableHeaderCell>
          <TableHeaderCell width="100px" align="center">Qty</TableHeaderCell>
          <TableHeaderCell width="120px" align="right">Price</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableRow>
        <TableCell>Product A - Premium Widget</TableCell>
        <TableCell width="100px" align="center">5</TableCell>
        <TableCell width="120px" align="right">$49.99</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Product B - Standard Widget with extended description</TableCell>
        <TableCell width="100px" align="center">10</TableCell>
        <TableCell width="120px" align="right">$29.99</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Product C - Basic</TableCell>
        <TableCell width="100px" align="center">3</TableCell>
        <TableCell width="120px" align="right">$9.99</TableCell>
      </TableRow>
    </TableContainer>
  ),
};

export const CenteredContent: Story = {
  render: () => (
    <TableContainer>
      <TableHeader>
        <TableRow>
          <TableHeaderCell align="center">ID</TableHeaderCell>
          <TableHeaderCell align="center">Status</TableHeaderCell>
          <TableHeaderCell align="center">Date</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableRow>
        <TableCell align="center">#001</TableCell>
        <TableCell align="center">Completed</TableCell>
        <TableCell align="center">2024-01-15</TableCell>
      </TableRow>
      <TableRow>
        <TableCell align="center">#002</TableCell>
        <TableCell align="center">In Progress</TableCell>
        <TableCell align="center">2024-01-16</TableCell>
      </TableRow>
    </TableContainer>
  ),
};

const people = [
  { name: "Dana Lee", role: "Admin", seen: "Today at 9:41 am", seats: 3 },
  { name: "Ben Carter", role: "Member", seen: "Yesterday at 4:12 pm", seats: 1 },
  { name: "Omar Reyes", role: "Member", seen: "Mon at 11:05 am", seats: 2 },
  { name: "Mei Tanaka", role: "Guest", seen: "Last week at 2:30 pm", seats: 1 },
];

// Plain header text as tall as the sort Button beside it, so the row lines up
const HeaderText = ({ children, end }: { children: React.ReactNode; end?: boolean }) => (
  <div style={{ minHeight: 32, display: "flex", alignItems: "center", justifyContent: end ? "flex-end" : "flex-start" }}>{children}</div>
);

function ScrollsDemo() {
  const [dir, setDir] = useState<"ascending" | "descending">("ascending");
  const rows = [...people].sort((a, b) => (dir === "ascending" ? 1 : -1) * a.name.localeCompare(b.name));
  return (
    <TableContainer aria-label="Team members" minWidth="560px">
      <TableHeader>
        <TableRow>
          <TableHeaderCell sort={dir}>
            <Button
              size="small"
              type="tertiary"
              state="enabled"
              label="Name"
              decoIcon={dir === "ascending" ? "ArrowUp" : "ArrowDown"}
              onClickButton={() => setDir(dir === "ascending" ? "descending" : "ascending")}
            />
          </TableHeaderCell>
          <TableHeaderCell width="120px"><HeaderText>Role</HeaderText></TableHeaderCell>
          <TableHeaderCell width="160px"><HeaderText>Last seen</HeaderText></TableHeaderCell>
          <TableHeaderCell width="120px" align="right"><HeaderText end>Seats</HeaderText></TableHeaderCell>
        </TableRow>
      </TableHeader>
      {rows.map((p) => (
        <TableRow key={p.name}>
          <TableCell>{p.name}</TableCell>
          <TableCell width="120px">{p.role}</TableCell>
          <TableCell width="160px">{p.seen}</TableCell>
          <TableCell width="120px" align="right">{p.seats}</TableCell>
        </TableRow>
      ))}
    </TableContainer>
  );
}

// Shot at 375px (the "phone" tag): the page does not scroll sideways; the table scrolls inside its named region
export const Scrolls: Story = {
  tags: ["phone"],
  render: () => <ScrollsDemo />,
};

// Shot at 375px (the "phone" tag): a Link that says it opens a new tab sits in the last column,
// and its hidden words scroll with the table, so the page still does not scroll sideways
export const ScrollsWithLinks: Story = {
  tags: ["phone"],
  render: () => (
    <TableContainer aria-label="Sources" minWidth="640px">
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Claim</TableHeaderCell>
          <TableHeaderCell>Value</TableHeaderCell>
          <TableHeaderCell>Source</TableHeaderCell>
        </TableRow>
      </TableHeader>
      {[
        { claim: "Seats on the free plan", value: "5", label: "Pricing", href: "https://plumvale.example/pricing" },
        { claim: "Single sign-on", value: "Yes, on Team", label: "Security", href: "https://plumvale.example/security" },
      ].map((row) => (
        <TableRow key={row.claim}>
          <TableCell rowHeader>{row.claim}</TableCell>
          <TableCell>{row.value}</TableCell>
          <TableCell>
            <Link href={row.href} size="body2" openInNewTab announceNewTab>{row.label}</Link>
          </TableCell>
        </TableRow>
      ))}
    </TableContainer>
  ),
};

// The table paints no background, so on a panel it takes the panel's colour.
export const OnPanel: Story = {
  render: () => (
    <Surface tone="panel">
      <TableContainer aria-label="Invoices">
        <TableHeader>
          <TableRow>
            <TableHeaderCell width="200px">Name</TableHeaderCell>
            <TableHeaderCell width="150px" align="right">Amount</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableRow>
          <TableCell width="200px">John Doe</TableCell>
          <TableCell width="150px" align="right">$1,234.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell width="200px">Jane Smith</TableCell>
          <TableCell width="150px" align="right">$567.89</TableCell>
        </TableRow>
      </TableContainer>
    </Surface>
  ),
};

const keys = [
  { name: "Deploy bot", key: "acme_live_4f9k…", created: "Today", lastUsed: "2 hours ago" },
  { name: "CI pipeline", key: "acme_live_7Hd2…", created: "Oct 3, 2026", lastUsed: "Never" },
];

// `stackOnPhone`, shot at 1024px and at 375px (the "shell" tag). On a desktop it is a plain table. Under 640px each
// row stacks: the header row is hidden from the eye only, each cell shows its `label`, and the Button comes last.
export const StacksOnPhone: Story = {
  tags: ["shell"],
  render: () => (
    <TableContainer stackOnPhone>
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Name</TableHeaderCell>
          <TableHeaderCell width="150px">Key</TableHeaderCell>
          <TableHeaderCell width="110px">Created</TableHeaderCell>
          <TableHeaderCell width="110px">Last used</TableHeaderCell>
          <TableHeaderCell width="100px" align="right">Actions</TableHeaderCell>
        </TableRow>
      </TableHeader>
      {keys.map((k) => (
        <TableRow key={k.name}>
          <TableCell>{k.name}</TableCell>
          <TableCell width="150px" label="Key">{k.key}</TableCell>
          <TableCell width="110px" label="Created">{k.created}</TableCell>
          <TableCell width="110px" label="Last used">{k.lastUsed}</TableCell>
          <TableCell width="100px" align="right">
            <Cluster justify="end">
              <Button size="small" type="tertiary" state="enabled" label="Revoke" aria-label={`Revoke ${k.name}`} />
            </Cluster>
          </TableCell>
        </TableRow>
      ))}
    </TableContainer>
  ),
};

// `lead` marks the picture cell. Stacked, it stays at the start and the other cells stack beside it.
export const StacksWithLead: Story = {
  tags: ["shell"],
  render: () => (
    <TableContainer stackOnPhone>
      {[
        { name: "Plumvale CRM", does: "Search contacts and deals, and add notes to them.", icon: Users, label: "Connect" },
        { name: "Harbor Docs", does: "Search and read your team's documents.", icon: FileText, label: "Manage Tools" },
      ].map((s) => (
        <TableRow key={s.name}>
          <TableCell width="36px" lead><Icon icon={s.icon} size="small" color="secondary" /></TableCell>
          <TableCell>
            <Stack gap="small">
              <Heading level={2} size="subtitle1">{s.name}</Heading>
              <Paragraph tone="secondary" size="body2" measure="none">{s.does}</Paragraph>
            </Stack>
          </TableCell>
          <TableCell width="140px" align="right">
            <Cluster justify="end">
              <Button size="small" type="secondary" state="enabled" label={s.label} />
            </Cluster>
          </TableCell>
        </TableRow>
      ))}
    </TableContainer>
  ),
};

// `highlighted` fills one column, header and cells, so it stands out. Words in it use the primary color. The sort
// Button in the header keeps its own words. Stacked on a phone, each highlighted cell keeps its fill.
export const HighlightedColumn: Story = {
  tags: ["shell"],
  render: () => (
    <TableContainer stackOnPhone aria-label="Plans">
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Feature</TableHeaderCell>
          <TableHeaderCell width="140px" highlighted>Team</TableHeaderCell>
          <TableHeaderCell width="140px" highlighted={false}>Business</TableHeaderCell>
        </TableRow>
      </TableHeader>
      {[
        { f: "Seats", a: "Up to 10", b: "Unlimited" },
        { f: "History", a: "30 days", b: "1 year" },
        { f: "Support", a: "Email", b: "Phone and email" },
      ].map((r) => (
        <TableRow key={r.f}>
          <TableCell rowHeader>{r.f}</TableCell>
          <TableCell width="140px" label="Team" highlighted>{r.a}</TableCell>
          <TableCell width="140px" label="Business" highlighted={false}>{r.b}</TableCell>
        </TableRow>
      ))}
    </TableContainer>
  ),
};
