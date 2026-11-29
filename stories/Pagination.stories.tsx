import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Pagination from "../components/pagination";

const meta: Meta<typeof Pagination> = {
  title: "Components/Pagination",
  component: Pagination,
  argTypes: {
    page: { control: "number" },
    pageCount: { control: "number" },
    "aria-label": { control: "text" },
    variant: { control: "select", options: ["default", "compact"] },
    scrollTargetId: { control: "text" },
  },
  decorators: [(Story) => <div style={{ width: 360, padding: 16 }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Pagination>;

function Demo(props: React.ComponentProps<typeof Pagination>) {
  const [page, setPage] = useState(props.page);
  return <Pagination {...props} page={page} onPageChange={setPage} />;
}

export const Default: Story = {
  args: { page: 3, pageCount: 12 },
  render: (args) => <Demo {...args} />,
};

export const Compact: Story = {
  args: { page: 2, pageCount: 5, variant: "compact", "aria-label": "Invoice pages" },
  render: (args) => <Demo {...args} />,
};

// For tests/interactions.spec.ts only: starts on `page` of `pageCount` and prints every page it is asked for
function ProbeDemo({ page: first, pageCount }: { page: number; pageCount: number }) {
  const [page, setPage] = useState(first);
  const [calls, setCalls] = useState<number[]>([]);
  return (
    <div>
      <button type="button">Before</button>
      <Pagination
        page={page}
        pageCount={pageCount}
        onPageChange={(p) => {
          setPage(p);
          setCalls((c) => [...c, p]);
        }}
      />
      <p data-testid="calls">{calls.join(",")}</p>
    </div>
  );
}

export const Probe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  args: { page: 1, pageCount: 500 },
  render: (args) => <ProbeDemo page={args.page} pageCount={args.pageCount} />,
};

// For tests/interactions.spec.ts only: the table (here a heading) is far below the controls, so a press scrolls to it.
// The buttons change the page and the count from outside, which must not scroll.
function ScrollProbeDemo({ page: first, pageCount: firstCount }: { page: number; pageCount: number }) {
  const [page, setPage] = useState(first);
  const [count, setCount] = useState(firstCount);
  return (
    <div>
      <button type="button" onClick={() => setPage(1)}>Reset page</button>
      <button type="button" onClick={() => setCount(2)}>Fewer pages</button>
      <Pagination page={page} pageCount={count} onPageChange={setPage} scrollTargetId="pagination-probe-table" />
      <div style={{ height: 2400 }} />
      <h2 id="pagination-probe-table">Table</h2>
      <div style={{ height: 2400 }} />
    </div>
  );
}

export const ScrollProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  args: { page: 1, pageCount: 5 },
  render: (args) => <ScrollProbeDemo page={args.page} pageCount={args.pageCount} />,
};
