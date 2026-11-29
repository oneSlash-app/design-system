import type { Meta, StoryObj } from "@storybook/react";
import SearchDialog from "../components/searchDialog";
declare const meta: Meta<typeof SearchDialog>;
export default meta;
interface DemoArgs {
    /** The words in the field on the first render; their results show at once. */
    initialQuery: string;
    /** How long a reply takes, in ms. Words that start with 'slow' always take 2000 ms. */
    delay: number;
    /** The first request fails; 'Try Again' then works. */
    failFirst: boolean;
    /** Every request fails. */
    failAll: boolean;
}
export declare const Results: StoryObj<DemoArgs>;
export declare const States: StoryObj<DemoArgs>;
export declare const Probe: StoryObj<DemoArgs>;
