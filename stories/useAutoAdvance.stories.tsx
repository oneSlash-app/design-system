import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import useAutoAdvance from "../components/useAutoAdvance";
import Button from "../components/button";
import Surface from "../components/surface";
import Paragraph from "../components/paragraph";

interface ProbeArgs {
  interval?: number;
  paused?: boolean;
  count?: number;
}

const steps = ["Connect", "Invite", "Ship"];

// For tests/interactions.spec.ts: three steps that move on a timer. 'Pause'/'Play' sits outside the held area,
// as it does in a demo; pointer over or focus inside the Surface holds the timer.
// 'Dismiss' takes itself away, so a test can remove the element that has focus.
function ProbeBox({ interval, paused, count = steps.length }: ProbeArgs) {
  const { index, setIndex, playing, toggle, holdProps } = useAutoAdvance(count, { interval, paused });
  const [dismissed, setDismissed] = useState(false);
  return (
    <div style={{ width: 360 }}>
      <Button size="small" type="secondary" state="enabled" label={playing ? "Pause" : "Play"} onClickButton={toggle} />
      <div data-testid="held" {...holdProps}>
        <Surface padding="small">
          {steps.slice(0, count).map((s, i) => (
            <Button key={s} size="small" type="tertiary" state={i === index ? "selected" : "enabled"} label={s} onClickButton={() => setIndex(i)} />
          ))}
          {!dismissed && <Button size="small" type="tertiary" state="enabled" label="Dismiss" onClickButton={() => setDismissed(true)} />}
        </Surface>
      </div>
      <Paragraph>
        Step: <output data-testid="step">{index}</output>
      </Paragraph>
    </div>
  );
}

// 'Remove' takes the probe away, so a test can check that no timer is left behind
function Holder(args: ProbeArgs) {
  const [shown, setShown] = useState(true);
  return (
    <>
      {shown && <ProbeBox {...args} />}
      <Button size="small" type="secondary" state="enabled" label="Remove" onClickButton={() => setShown(false)} />
    </>
  );
}

const meta: Meta<ProbeArgs> = {
  title: "Hooks/useAutoAdvance",
  tags: ["!dev", "!autodocs", "test-only"],
};
export default meta;

export const Probe: StoryObj<ProbeArgs> = {
  args: { interval: 6000, paused: false, count: 3 },
  render: (args) => <Holder {...args} />,
};
