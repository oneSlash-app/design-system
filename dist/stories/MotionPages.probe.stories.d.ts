import type { Meta, StoryObj } from "@storybook/react";
declare const meta: Meta;
export default meta;
type Story = StoryObj;
export declare const PagerProbe: StoryObj<{
    answer: "now" | "never" | "late";
}>;
export declare const LightboxProbe: Story;
export declare const TabsProbe: StoryObj<{
    layout: "top" | "side";
}>;
export declare const NestedProbe: Story;
export declare const HeaderProbe: Story;
export declare const CalendarProbe: Story;
export declare const OpenProbe: StoryObj<{
    start: string;
    panel: boolean;
}>;
