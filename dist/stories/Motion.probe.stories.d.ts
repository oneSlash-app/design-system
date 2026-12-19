import type { Meta, StoryObj } from "@storybook/react";
declare const meta: Meta;
export default meta;
type Story = StoryObj;
export declare const PressProbe: Story;
export declare const SwitchProbe: StoryObj<{
    answer: "now" | "never" | "late";
    disabled: boolean;
    busy: boolean;
}>;
export declare const OpenProbe: Story;
