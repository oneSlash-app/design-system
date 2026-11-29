import React, { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import SearchDialog, { type SearchGroup, type SearchResult } from "../components/searchDialog";
import Button from "../components/button";

const meta: Meta<typeof SearchDialog> = {
  title: "Components/SearchDialog",
  component: SearchDialog,
};

export default meta;

// A real app asks its server. These stand in for the pages and tasks it finds.
type Entry = SearchResult & { group: string };
const entries: Entry[] = [
  { group: "Docs", id: "launch-plan", title: "Launch plan", excerpt: "The plan for the spring launch, with the dates and who owns each step.", href: "#launch-plan", iconName: "FileText", secondLabel: "Acme Design" },
  { group: "Docs", id: "pricing-notes", title: "Pricing notes", excerpt: "Free, Pro and Business, and what each plan includes.", href: "#pricing-notes", iconName: "FileText", secondLabel: "Acme Marketing" },
  { group: "Docs", id: "hiring-plan", title: "Hiring plan", excerpt: "Two designers and one engineer before the launch.", href: "#hiring-plan", iconName: "FileText", secondLabel: "Acme Engineering" },
  { group: "Docs", id: "cpp-client", title: "C++ (beta) client", excerpt: "Install the C++ (beta) client and sign in with an API key.", href: "#cpp-client", iconName: "FileText", secondLabel: "Acme Engineering" },
  { group: "Tasks", id: "press-kit", title: "Update the press kit", excerpt: "New screenshots for the launch plan.", href: "#press-kit", iconName: "SquareCheck", secondLabel: "Acme Design" },
  { group: "Tasks", id: "design-review", title: "Plan the design review", href: "#design-review", iconName: "SquareCheck", secondLabel: "Acme Design" },
  // Ids are unique within a group only: this channel shares its id with the doc above
  { group: "Channels", id: "launch-plan", title: "launch-plan", href: "#launch-channel", iconName: "Hash", secondLabel: "Acme Design" },
];

// Every word typed must appear in the title or the excerpt
function find(query: string): SearchGroup[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = entries.filter((e) => words.every((w) => `${e.title} ${e.excerpt ?? ""}`.toLowerCase().includes(w)));
  return ["Docs", "Tasks", "Channels"]
    .map((label) => ({ label, items: hits.filter((e) => e.group === label).map(({ group: _g, ...item }) => item) }))
    .filter((g) => g.items.length > 0);
}

const recent: SearchResult[] = entries.slice(0, 3).map(({ group: _g, ...item }) => item);

interface DemoArgs {
  /** The words in the field on the first render; their results show at once. */
  initialQuery: string;
  /** How long a reply takes, in ms. Words that start with 'slow' always take 2000 ms. */
  delay: number;
  /** The first request fails; 'Try Again' then works. */
  failFirst: boolean;
  /** Every request fails. */
  failAll: boolean;
}

// The caller's side: fetch on each change, show 'loading' while waiting, and drop a reply for an older query.
function SearchDemo({ initialQuery, delay, failFirst, failAll }: DemoArgs) {
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState(initialQuery);
  const [groups, setGroups] = useState<SearchGroup[]>(() => (initialQuery.trim() ? find(initialQuery) : []));
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(() =>
    initialQuery.trim() ? (failAll || failFirst ? "error" : "done") : "idle",
  );
  const latest = useRef(0);
  const requests = useRef(failFirst && initialQuery.trim() ? 1 : 0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function search(q: string) {
    const token = ++latest.current;
    if (!q.trim()) {
      setGroups([]);
      setStatus("idle");
      return;
    }
    setStatus("loading");
    const n = requests.current++;
    const wait = q.trim().toLowerCase().startsWith("slow") ? 2000 : delay;
    timers.current.push(
      setTimeout(() => {
        // A reply for an older query is dropped, so the results always answer what is in the field
        if (token !== latest.current) return;
        if (failAll || (failFirst && n === 0)) {
          setStatus("error");
          return;
        }
        setGroups(find(q));
        setStatus("done");
      }, wait),
    );
  }

  return (
    <div>
      <Button size="medium" type="secondary" state="enabled" label="Search" decoIcon="Search" aria-haspopup="dialog" onClickButton={() => setOpen(true)} />
      <SearchDialog
        isOpen={open}
        onClose={() => setOpen(false)}
        query={query}
        onQueryChange={(q) => {
          setQuery(q);
          search(q);
        }}
        groups={groups}
        status={status}
        onRetry={() => search(query)}
        recent={recent}
        placeholder="Search docs, tasks and channels"
      />
    </div>
  );
}

const argTypes = {
  initialQuery: { control: "text" },
  delay: { control: "number" },
  failFirst: { control: "boolean" },
  failAll: { control: "boolean" },
} as const;

// Open on the first render with results for 'plan', grouped, the words marked.
export const Results: StoryObj<DemoArgs> = {
  args: { initialQuery: "plan", delay: 200, failFirst: false, failAll: false },
  argTypes,
  render: (args) => <SearchDemo {...args} />,
};

// No results by default. Set failAll for the failure, or a long delay and type for 'Searching'.
export const States: StoryObj<DemoArgs> = {
  args: { initialQuery: "roadmap", delay: 200, failFirst: false, failAll: false },
  argTypes,
  render: (args) => <SearchDemo {...args} />,
};

// For tests/interactions.spec.ts: the same caller, opened empty, args from the URL.
export const Probe: StoryObj<DemoArgs> = {
  tags: ["!dev", "!autodocs", "test-only"],
  args: { initialQuery: "", delay: 50, failFirst: false, failAll: false },
  render: (args) => <SearchDemo {...args} />,
};
