import type { Meta, StoryObj } from "@storybook/react";
import Diff from "../components/diff";
declare const meta: Meta<typeof Diff>;
export default meta;
type Story = StoryObj<typeof Diff>;
export declare const Short: Story;
export declare const LongLine: Story;
export declare const Capped: Story;
export declare const Empty: Story;
