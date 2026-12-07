import type { Meta, StoryObj } from "@storybook/react";
import DiffText from "../components/diffText";
declare const meta: Meta<typeof DiffText>;
export default meta;
type Story = StoryObj<typeof DiffText>;
export declare const Changes: Story;
export declare const NoChanges: Story;
export declare const LongWord: Story;
