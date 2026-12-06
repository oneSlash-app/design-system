import type { Meta, StoryObj } from "@storybook/react";
import CodeBlock from "../components/codeBlock";
declare const meta: Meta<typeof CodeBlock>;
export default meta;
type Story = StoryObj<typeof CodeBlock>;
export declare const Short: Story;
export declare const LongLine: Story;
export declare const MaxRows: Story;
interface ProbeArgs {
    clipboard: "refuse" | "missing" | "accept";
    wrap?: boolean;
}
export declare const Probe: StoryObj<ProbeArgs>;
export declare const Framed: Story;
