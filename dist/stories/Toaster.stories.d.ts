import type { Meta, StoryObj } from "@storybook/react";
import Toaster from "../components/toaster";
declare const meta: Meta<typeof Toaster>;
export default meta;
type Story = StoryObj<typeof Toaster>;
export declare const Stack: Story;
type AnnouncerProbeArgs = {
    onMount: boolean;
};
export declare const AnnouncerProbe: StoryObj<AnnouncerProbeArgs>;
