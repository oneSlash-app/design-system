import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import AppShell from "../components/appShell";
declare const meta: Meta<typeof AppShell>;
export default meta;
declare function ShellBox({ initialNav, initialPane, resizable }: {
    initialNav?: boolean;
    initialPane?: boolean;
    resizable?: boolean;
}): React.JSX.Element;
type Story = StoryObj<typeof ShellBox>;
export declare const Default: Story;
export declare const WithPane: Story;
export declare const Phone: Story;
export declare const Probe: Story;
export declare const DisabledChoice: Story;
