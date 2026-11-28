import type { Meta, StoryObj } from "@storybook/react";
import Message from "../components/message";
declare const meta: Meta<typeof Message>;
export default meta;
type Story = StoryObj<typeof Message>;
export declare const Person: Story;
export declare const Agent: Story;
export declare const Compact: Story;
export declare const WithActions: Story;
