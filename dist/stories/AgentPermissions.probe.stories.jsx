import React from "react";
import AgentPermissionsLevels from "../cases/agent-permissions/levels";
import AgentPermissionsPerTool from "../cases/agent-permissions/per-tool";
var meta = {
    title: "AgentPermissions",
    component: AgentPermissionsLevels,
};
export default meta;
// For tests/interactions.spec.ts only: a member's view, who cannot change the settings
export var LevelsMemberProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <AgentPermissionsLevels canChange={false}/>; },
};
// For tests/interactions.spec.ts only: a member's view, who cannot change the tools
export var PerToolMemberProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <AgentPermissionsPerTool canChange={false}/>; },
};
