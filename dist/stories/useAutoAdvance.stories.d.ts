import type { Meta, StoryObj } from "@storybook/react";
interface ProbeArgs {
    interval?: number;
    paused?: boolean;
    count?: number;
}
declare const meta: Meta<ProbeArgs>;
export default meta;
export declare const Probe: StoryObj<ProbeArgs>;
