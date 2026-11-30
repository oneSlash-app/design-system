import type { Meta, StoryObj } from "@storybook/react";
import StatTile from "../components/statTile";
declare const meta: Meta<typeof StatTile>;
export default meta;
type Story = StoryObj<typeof StatTile>;
export declare const Default: Story;
export declare const Row: Story;
export declare const RowPhone: Story;
export declare const States: Story;
export declare const Large: Story;
export declare const Percent: Story;
export declare const InAppShell: StoryObj<{
    pane: boolean;
}>;
