import type { Meta, StoryObj } from "@storybook/react";
import CopyField from "../components/copyField";
declare const meta: Meta<typeof CopyField>;
export default meta;
type Story = StoryObj<typeof CopyField>;
export declare const Default: Story;
export declare const RevealOnce: Story;
interface ProbeArgs {
    clipboard: "refuse" | "missing" | "accept";
}
export declare const Probe: StoryObj<ProbeArgs>;
