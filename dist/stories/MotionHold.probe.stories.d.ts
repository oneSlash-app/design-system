import type { Meta, StoryObj } from "@storybook/react";
declare const meta: Meta;
export default meta;
type Story = StoryObj;
type Answer = {
    answer: "now" | "never" | "late";
};
export declare const DrawerProbe: StoryObj<Answer & {
    side: "start" | "end";
}>;
export declare const ToastProbe: Story;
export declare const ListProbe: StoryObj<Answer & {
    action: boolean;
    many: boolean;
    few: boolean;
}>;
export declare const DropProbe: Story;
