import type { Meta, StoryObj } from "@storybook/react";
import Navigation from "../components/navigation";
declare const meta: Meta<typeof Navigation>;
export default meta;
type Story = StoryObj<typeof Navigation>;
export declare const Default: Story;
export declare const WithNestedItems: Story;
export declare const Groups: Story;
