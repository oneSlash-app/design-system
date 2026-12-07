import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import LoadMore from "../components/loadMore";
import Message from "../components/message";
import Paragraph from "../components/paragraph";
import UserImage from "../components/userImage";
import VisuallyHidden from "../components/visuallyHidden";

const meta: Meta<typeof LoadMore> = {
  title: "Components/LoadMore",
  component: LoadMore,
  argTypes: {
    label: { control: "text" },
    loading: { control: "boolean" },
    failed: { control: "boolean" },
    auto: { control: "boolean" },
    edge: { control: "inline-radio", options: ["top", "bottom"] },
  },
  decorators: [(Story) => <div style={{ width: 360, maxWidth: "100%" }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof LoadMore>;

export const Default: Story = {
  args: { id: "default-more", label: "Show More", onLoad: () => {} },
};

// The Button keeps its label and its place in the Tab order while it loads
export const Loading: Story = {
  args: { id: "loading-more", label: "Show Earlier Messages", loading: true, onLoad: () => {} },
};

// A failed load: the Button's label asks to try again, and `failedText` says what went wrong in a line under it.
// The page also says it in a live region, since the part announces nothing.
export const Failed: Story = {
  args: { id: "failed-more", label: "Try Again", failed: true, failedText: "Could not load earlier messages.", onLoad: () => {} },
  render: (args) => (
    <>
      <LoadMore {...args} />
      <VisuallyHidden role="status">{args.failed ? args.failedText : ""}</VisuallyHidden>
    </>
  ),
};

const people = ["Ben Carter", "Omar Reyes", "Dana Lee"];

interface ThreadProps {
  edge?: "top" | "bottom";
  auto?: boolean;
  fail?: boolean;
  initial?: number;
  page?: number;
  pages?: number;
  delay?: number;
  atEnd?: boolean;
  height?: number;
  /** A newer message arrives at the bottom 100ms into each load */
  append?: boolean;
  /** Only the first load fails */
  failOnce?: boolean;
  /** The line under the Button after a failure. With it, the line and 'Try Again' stay while the next try loads. */
  failedText?: string;
}

// A thread in a box that scrolls. The older page comes `delay` ms after onLoad, as an app's fetch does.
// onLoad is a new function on every render on purpose, and the timer is cleared on unmount.
function Thread({ edge = "top", auto = false, fail = false, initial = 20, page = 10, pages = 99, delay = 500, atEnd = true, height = 240, append = false, failOnce = false, failedText }: ThreadProps) {
  const first = 1000;
  const [rows, setRows] = React.useState(() => Array.from({ length: initial }, (_, i) => first + i));
  const [loads, setLoads] = React.useState(0);
  const [loaded, setLoaded] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const box = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>();
  const newer = React.useRef<ReturnType<typeof setTimeout>>();
  const calls = React.useRef(0);
  React.useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(newer.current);
  }, []);
  React.useLayoutEffect(() => {
    if (atEnd && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [atEnd]);

  const onLoad = () => {
    setLoads((n) => n + 1);
    calls.current += 1;
    const fails = fail || (failOnce && calls.current === 1);
    setLoading(true);
    if (!failedText) setFailed(false);
    if (append) newer.current = setTimeout(() => setRows((now) => [...now, now[now.length - 1] + 1]), 100);
    timer.current = setTimeout(() => {
      if (fails) {
        setFailed(true);
      } else {
        setFailed(false);
        setRows((now) =>
          edge === "top"
            ? [...Array.from({ length: page }, (_, i) => now[0] - page + i), ...now]
            : [...now, ...Array.from({ length: page }, (_, i) => now[now.length - 1] + 1 + i)],
        );
        setLoaded((n) => n + 1);
      }
      setLoading(false);
    }, delay);
  };

  const more = loaded < pages && (
    <LoadMore
      id="thread-more"
      label={failed ? "Try Again" : edge === "top" ? "Show Earlier Messages" : "Show Later Messages"}
      edge={edge}
      auto={auto}
      loading={loading}
      failed={failed}
      failedText={failedText}
      onLoad={() => onLoad()}
    />
  );

  return (
    <div className="flex flex-col gap-2">
      <div ref={box} role="region" aria-label="Thread" tabIndex={0} style={{ height, overflowY: "auto" }}>
        {edge === "top" && more}
        {rows.map((n) => (
          <Message key={n} id={`thread-${n}`} aria-label={`Message ${n}`} avatar={<UserImage userHandle={people[n % 3]} />} name={people[n % 3]}>
            <Paragraph>Message {n}</Paragraph>
          </Message>
        ))}
        {edge === "bottom" && more}
      </div>
      {failed && <Paragraph role="status">Could not load messages.</Paragraph>}
      <Paragraph>Loads: <span data-testid="loads">{loads}</span></Paragraph>
      <Paragraph>Rows: <span data-testid="rows">{rows.length}</span></Paragraph>
    </div>
  );
}

// Older messages above the first one, pressed by hand. The Button is in view at first.
export const OlderMessages: Story = {
  render: () => <Thread atEnd={false} pages={3} delay={600} />,
};

// Test-only: the thread starts at its end, and the older page loads by itself when the Button scrolls into view.
export const AutoProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread auto delay={600} />,
};

// Test-only: the load always fails. The Button is in view on mount.
export const FailProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread auto fail atEnd={false} delay={150} />,
};

// Test-only: the first load fails, with a line under the Button. The line and 'Try Again' stay while the next try loads.
export const FailedTextProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread failOnce failedText="Could not load earlier messages." atEnd={false} delay={300} />,
};

// Test-only: every load fails, with a line under the Button.
export const FailedTextAgainProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread fail failedText="Could not load earlier messages." atEnd={false} delay={300} />,
};

// Test-only: pressed by hand at the top edge, scrolled to the end first.
export const HandProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread delay={200} />,
};

// Test-only: the bottom edge, with newer rows added below.
export const BottomProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread edge="bottom" atEnd={false} delay={200} />,
};

// Test-only: two rows in a tall box, so the Button is still in view after a page. Three pages of two rows, then nothing is left.
export const ShortProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread auto atEnd={false} initial={2} page={2} pages={3} delay={400} height={600} />,
};

// Test-only: the last page. The app removes the part in the same update that adds the rows.
export const LastPageProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread pages={1} delay={300} />,
};

// Test-only: a slow load, so a person can scroll while it runs.
export const SlowProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread delay={800} />,
};

// Test-only: a newer message arrives at the bottom while the older page loads.
export const AppendProbe: Story = {
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => <Thread delay={500} append />,
};
