import type { Meta, StoryObj } from "@storybook/react";
import Switch from "../components/switch";
declare const meta: Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof Switch>;
export declare const Default: Story;
export declare const WithDescription: Story;
export declare const Busy: Story;
export declare const Error: Story;
export declare const Disabled: Story;
interface ProbeArgs {
    fails: boolean;
}
export declare const Probe: StoryObj<ProbeArgs>;
