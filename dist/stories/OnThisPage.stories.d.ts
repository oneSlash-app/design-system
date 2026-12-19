import type { Meta, StoryObj } from "@storybook/react";
import OnThisPage from "../components/onThisPage";
declare const meta: Meta<typeof OnThisPage>;
export default meta;
type Story = StoryObj<typeof OnThisPage>;
export declare const LongPage: Story;
export declare const Probe: Story;
export declare const AsideStartProbe: Story;
export declare const HeaderProbe: Story;
export declare const HashProbe: Story;
export declare const HashScrolledProbe: Story;
export declare const KeepProbe: Story;
export declare const Row: Story;
interface RowProbeArgs {
    header: "shown" | "absent" | "late";
    /** Open with the #hash as a server-rendered page does: the browser has jumped before any effect runs */
    jump: boolean;
    /** How far the person then scrolled, before the effects run */
    scrolledOn: number;
    strict: boolean;
    /** In a PageShell with an aside, which sets a scroll margin on h2 and h3 by class */
    aside: boolean;
    ownMargin: string;
}
export declare const RowProbe: StoryObj<RowProbeArgs>;
export declare const RowRootProbe: Story;
