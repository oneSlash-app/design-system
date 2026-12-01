import type { Meta, StoryObj } from "@storybook/react";
import Composer from "../components/composer";
declare const meta: Meta<typeof Composer>;
export default meta;
type Story = StoryObj<typeof Composer>;
export declare const Empty: Story;
export declare const WithText: Story;
export declare const WithTools: Story;
export declare const WithAttachments: Story;
export declare const Stop: Story;
export declare const Disabled: Story;
export declare const WithActions: Story;
export declare const DropAndPaste: Story;
export declare const DropProbe: StoryObj<{
    disabled: boolean;
}>;
interface ProbeArgs {
    submitOnEnter: boolean;
    canSubmit?: boolean;
    disabled: boolean;
    sending: boolean;
    stop: boolean;
    withActions: boolean;
    takeEnter: boolean;
    withAbove: boolean;
}
export declare const Probe: StoryObj<ProbeArgs>;
