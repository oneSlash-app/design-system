import type { Meta, StoryObj } from "@storybook/react";
import SignupFromSiteWithPlan from "../cases/signup-from-site/with-plan";
declare const meta: Meta<typeof SignupFromSiteWithPlan>;
export default meta;
type Story = StoryObj<typeof SignupFromSiteWithPlan>;
export declare const UnknownPlanProbe: Story;
export declare const FailOnceProbe: Story;
