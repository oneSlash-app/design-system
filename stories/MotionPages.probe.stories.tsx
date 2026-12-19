import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Button from "../components/button";
import Calendar from "../components/calendar";
import Drawer from "../components/drawer";
import Lightbox from "../components/lightbox";
import Modal from "../components/modal";
import OpenFrom, { OpenItem } from "../components/openFrom";
import Pager from "../components/pager";
import TabbedPanels from "../components/tabbedPanels";

// Probes for tests/motion-pages.spec.ts. They are not part of the docs.
const meta: Meta = { title: "MotionPages", tags: ["!dev", "!autodocs", "test-only"] };
export default meta;
type Story = StoryObj;

const button = { size: "medium", type: "secondary", state: "enabled" } as const;
const names = ["Atlas", "Front Desk", "Field Notes", "Night Shift"];
const heights = [200, 320, 240, 200];

export const PagerProbe: StoryObj<{ answer: "now" | "never" | "late" }> = {
  args: { answer: "now" },
  render: ({ answer }) => {
    const [index, setIndex] = useState(1);
    const [calls, setCalls] = useState<number[]>([]);
    const [on, setOn] = useState(0);
    return (
      <div style={{ width: 360, padding: "0 15px" }}>
        <div style={{ display: "flex", gap: 8 }}>
          <Button {...button} label="Previous" state={index === 0 ? "disabled" : "enabled"} onClickButton={() => setIndex((i) => i - 1)} />
          <Button {...button} label="Next" state={index === 3 ? "disabled" : "enabled"} onClickButton={() => setIndex((i) => i + 1)} />
        </div>
        <Pager
          index={index}
          count={4}
          getLabel={(i) => names[i]}
          onIndexChange={(i) => {
            setCalls((c) => [...c, i]);
            if (answer === "now") setIndex(i);
            if (answer === "late") setTimeout(() => setIndex(i), 500);
          }}
          renderPage={(i) => (
            <div data-page={i} style={{ height: heights[i], background: ["#cde", "#fdc", "#dfc", "#ccd"][i] }}>
              <h2>{names[i]}</h2>
              <button type="button" onClick={() => setOn((n) => n + 1)}>In {names[i]}</button>
              <div data-testid={`strip-${i}`} style={{ overflowX: "auto" }}><div style={{ width: 900 }}>A strip that scrolls</div></div>
              <input aria-label={`Field ${i}`} />
            </div>
          )}
        />
        <p id="after">After</p>
        <output data-testid="calls">{calls.join(" ")}</output>
        <output data-testid="on">{on}</output>
      </div>
    );
  },
};

const picture = (color: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="${color}"/></svg>`)}`;

export const LightboxProbe: Story = {
  render: () => {
    const [index, setIndex] = useState(0);
    return (
      <Lightbox
        isOpen
        onClose={() => {}}
        index={index}
        onIndexChange={setIndex}
        images={["teal", "coral", "navy"].map((color) => ({ src: picture(color), alt: `A ${color} field`, caption: `The ${color} one` }))}
      />
    );
  },
};

export const TabsProbe: StoryObj<{ layout: "top" | "side" }> = {
  args: { layout: "top" },
  render: ({ layout }) => {
    const [selected, setSelected] = useState("one");
    return (
      <div style={{ width: 360, padding: 15 }}>
        <TabbedPanels
          id="t"
          aria-label="Steps"
          layout={layout}
          selected={selected}
          onSelect={setSelected}
          items={["one", "two", "three"].map((id, i) => ({ id, label: id, panel: <div style={{ height: 120 + i * 40 }}>Panel {id}</div> }))}
        />
        <button type="button" id="by-itself" onClick={() => setTimeout(() => setSelected("three"), 30)}>Step by itself</button>
      </div>
    );
  },
};

// What a panel may hold: a Modal and a Drawer opened in it, a part with its own touches, a box that scrolls, a sticky line
export const NestedProbe: Story = {
  render: () => {
    const [selected, setSelected] = useState("one");
    const [over, setOver] = useState("");
    const panel = (id: string) => (
      <div data-panel={id} style={{ height: 1600 }}>
        <div data-testid={`sticky-${id}`} style={{ position: "sticky", top: 0, height: 30 }}>Stays</div>
        <button type="button" onClick={() => setOver("modal")}>Modal</button>
        <button type="button" onClick={() => setOver("drawer")}>Drawer</button>
        <div data-testid={`map-${id}`} style={{ height: 80, touchAction: "none" }}>A map</div>
        <div data-testid={`box-${id}`} className="touch-pan-y" style={{ height: 80, overflowY: "auto" }}><div style={{ height: 300 }}>A box that scrolls</div></div>
        {id === "one" && <Modal isOpen={over === "modal"} onClose={() => setOver("")} title="Rename">Words.</Modal>}
        {id === "one" && <Drawer isOpen={over === "drawer"} onClose={() => setOver("")} side="end" title="Filters">Words.</Drawer>}
      </div>
    );
    return (
      <div style={{ width: 360 }}>
        <TabbedPanels id="n" aria-label="Steps" selected={selected} onSelect={setSelected} items={["one", "two"].map((id) => ({ id, label: id, panel: panel(id) }))} />
      </div>
    );
  },
};

// A header that stays at the top, and an item with two links
export const HeaderProbe: Story = {
  render: () => {
    const [openId, setOpenId] = useState<string | null>(null);
    return (
      <div>
        <div style={{ position: "sticky", top: 0, height: 60, zIndex: 10, background: "#ccc" }}>Header</div>
        <OpenFrom
          openId={openId}
          list={["a", "b", "c", "d", "e", "f"].map((id) => (
            <OpenItem key={id} id={id} onOpen={setOpenId}>
              <div style={{ height: 300 }}><a href={`#${id}`}>Item {id}</a> <a href={`#more-${id}`}>More {id}</a></div>
            </OpenItem>
          ))}
          page={openId && <div style={{ height: 1500 }}><h2>Page {openId}</h2><button type="button" onClick={() => setOpenId(null)}>Back</button></div>}
        />
      </div>
    );
  },
};

export const CalendarProbe: Story = {
  render: () => {
    const [value, setValue] = useState("2026-10-14");
    return <div style={{ padding: 40 }}><Calendar id="cal" aria-label="Day" value={value} onChange={setValue} /></div>;
  },
};

export const OpenProbe: StoryObj<{ start: string; panel: boolean }> = {
  args: { start: "", panel: false },
  render: ({ start, panel }) => {
    const [openId, setOpenId] = useState<string | null>(start || null);
    const body = (
      <>
        <p style={{ height: 60, margin: 0 }}>Above</p>
        <OpenFrom
          openId={openId}
          list={
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {Array.from({ length: 24 }, (_, i) => (
                <button key={i} type="button" data-open-id={`p${i}`} style={{ height: 140 }} onClick={() => setOpenId(`p${i}`)}>Item {i}</button>
              ))}
              <input aria-label="Filter" />
            </div>
          }
          page={openId && (
            <article data-testid="page" style={{ height: 1200 }}>
              <button type="button" onClick={() => setOpenId(null)}>All Items</button>
              <button type="button" onClick={() => setOpenId("p23")}>Last one</button>
              <h2>Page {openId}</h2>
            </article>
          )}
        />
      </>
    );
    return panel ? <div id="panel" style={{ height: 400, overflowY: "auto" }}>{body}</div> : body;
  },
};
