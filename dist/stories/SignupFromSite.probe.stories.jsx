import React from "react";
import SignupFromSiteWithPlan from "../cases/signup-from-site/with-plan";
var meta = {
    title: "SignupFromSite",
    component: SignupFromSiteWithPlan,
};
export default meta;
// For tests/interactions.spec.ts only: an address with a plan the app does not know
export var UnknownPlanProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <SignupFromSiteWithPlan plan="enterprise"/>; },
};
// For tests/interactions.spec.ts only: the first request fails, so the picked plan can be seen to stay
export var FailOnceProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <SignupFromSiteWithPlan failOnce/>; },
};
