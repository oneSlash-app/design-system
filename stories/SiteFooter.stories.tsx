import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SiteFooter from "../components/siteFooter";

const meta: Meta<typeof SiteFooter> = {
  title: "Components/SiteFooter",
  component: SiteFooter,
  parameters: { layout: "fullscreen" },
};

export default meta;

const Bleed = ({ children }: { children: React.ReactNode }) => <div style={{ margin: "-1rem" }}>{children}</div>;

const brand = { href: "/", name: "Acme" };

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#changelog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#careers" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#documentation" },
      { label: "Status", href: "https://status.example.com", external: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#privacy" },
      { label: "Terms of Use", href: "#terms" },
    ],
  },
];

type Story = StoryObj<typeof SiteFooter>;

// Also shot at 375px by tests/stories.spec.ts (the "shell" tag): two columns across
export const Columns: Story = {
  tags: ["shell"],
  render: () => (
    <Bleed>
      <SiteFooter brand={brand} columns={columns} legal="© 2026 Acme" />
    </Bleed>
  ),
};

export const Simple: Story = {
  tags: ["shell"],
  render: () => (
    <Bleed>
      <SiteFooter
        links={[
          { label: "Privacy", href: "#privacy" },
          { label: "Terms of Use", href: "#terms" },
          { label: "Status", href: "https://status.example.com", external: true },
          { label: "Contact", href: "#contact" },
        ]}
        legal="© 2026 Acme"
      />
    </Bleed>
  ),
};
