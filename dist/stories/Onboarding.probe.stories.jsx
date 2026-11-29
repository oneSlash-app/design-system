import React from "react";
import OnboardingSteps from "../cases/onboarding/steps";
var meta = {
    title: "Onboarding",
    component: OnboardingSteps,
};
export default meta;
// For tests/interactions.spec.ts only: the workspace request fails once, then goes through
export var StepsProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <OnboardingSteps failOn="workspace"/>; },
};
