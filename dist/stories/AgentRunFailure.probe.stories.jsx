import React from "react";
import AgentRunFailureStepFailed from "../cases/agent-run-failure/step-failed";
var meta = {
    title: "AgentRunFailure",
    component: AgentRunFailureStepFailed,
};
export default meta;
// For tests/interactions.spec.ts only: the run starts at step 1 and fails at step 3, so focus moves when it stops
export var StepFailedProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <AgentRunFailureStepFailed live/>; },
};
