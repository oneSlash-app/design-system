import type { Meta, StoryObj } from "@storybook/react";
import SettingsSection from "../components/settingsSection";
declare const meta: Meta<typeof SettingsSection>;
export default meta;
type Story = StoryObj<typeof SettingsSection>;
export declare const Sections: Story;
export declare const Danger: Story;
export declare const Layout: Story;
export declare const LayoutStrictMode: StoryObj<{
    initialOpen: boolean;
}>;
export declare const ListDetail: Story;
