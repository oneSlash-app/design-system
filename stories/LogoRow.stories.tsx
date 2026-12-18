import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import LogoRow from "../components/logoRow";

const meta: Meta<typeof LogoRow> = {
  title: "Components/LogoRow",
  component: LogoRow,
};

export default meta;
type Story = StoryObj<typeof LogoRow>;

// Simple shapes stand in for marks. A real page passes the logos of its customers.
const shapes = [
  <circle key="c" cx="12" cy="12" r="9" />,
  <rect key="r" x="4" y="4" width="16" height="16" rx="3" />,
  <path key="t" d="M12 3 22 21H2Z" />,
  <path key="d" d="M12 2 22 12 12 22 2 12Z" />,
  <path key="p" d="M12 2 21 8V16L12 22 3 16V8Z" />,
  <path key="s" d="M12 2 14.9 8.9 22 9.6 16.7 14.4 18.2 21.5 12 17.8 5.8 21.5 7.3 14.4 2 9.6 9.1 8.9Z" />,
];
const mark = (n: number) => (
  <svg width={28} height={28} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    {shapes[n % shapes.length]}
  </svg>
);

const names = ["Kestrelby", "Velloway", "Paperline", "Harbor & Co", "Fernway", "Quillbase", "Tallow", "Dunmarrow", "Larkwend", "Pinecrest", "Pellisand", "Orrowick", "Cobalt Row"];
const items = (count: number) => names.slice(0, count).map((name, i) => ({ logo: mark(i), name }));

const Page = ({ children }: { children: React.ReactNode }) => <div style={{ padding: 24, maxWidth: 1100 }}>{children}</div>;

export const Wrap: Story = {
  render: () => (
    <Page>
      <LogoRow items={items(13)} />
    </Page>
  ),
};

export const Boxed: Story = {
  render: () => (
    <Page>
      <LogoRow layout="boxed" items={items(4)} />
    </Page>
  ),
};

export const Ruled: Story = {
  render: () => (
    <Page>
      <LogoRow layout="ruled" items={items(6)} />
    </Page>
  ),
};

// Long names and a link, for the test that nothing scrolls sideways on a phone
export const LongNames: Story = {
  tags: ["test-only"],
  render: () => (
    <Page>
      <LogoRow
        layout="ruled"
        items={[
          { logo: mark(0), name: "Kestrelbyindustrialholdingsinternational", href: "https://example.com/kestrelby" },
          { logo: mark(1), name: "Velloway" },
          { logo: mark(2), name: "Paperlinestationeryandprintingcompany" },
        ]}
      />
      <LogoRow items={[{ logo: mark(3), name: "Harborandcompanyshippingandfreightlogistics" }]} />
    </Page>
  ),
};

// Ruled at a phone's width: three across, two rows
export const RuledPhone: Story = {
  name: "Ruled, phone",
  tags: ["phone"],
  render: () => (
    <Page>
      <LogoRow layout="ruled" items={items(6)} />
    </Page>
  ),
};

// Every item a link, for the test that the focus ring is not cut at the edges
export const LinkedRuled: Story = {
  tags: ["test-only"],
  render: () => (
    <Page>
      <LogoRow layout="ruled" items={items(6).map((item) => ({ ...item, href: `https://example.com/${item.name.toLowerCase().replace(/\W+/g, "-")}` }))} />
    </Page>
  ),
};
