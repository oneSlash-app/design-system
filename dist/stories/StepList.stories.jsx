import React from "react";
import StepList from "../components/stepList";
var meta = {
    title: "Components/StepList",
    component: StepList,
    decorators: [
        function (Story) { return (<div style={{ maxWidth: "400px" }}>
        <Story />
      </div>); },
    ],
};
export default meta;
export var Progress = {
    render: function () { return (<StepList aria-label="Acme Agent progress" steps={[
            { label: "Read the file", status: "done" },
            { label: "Find the failing test", status: "done" },
            { label: "Edit the code", status: "running", detail: "src/billing.ts" },
            { label: "Run the tests" },
            { label: "Write a summary" },
        ]}/>); },
};
export var Plan = {
    render: function () { return (<StepList numbered aria-label="Plan" steps={[
            { label: "Back up the project" },
            { label: "Update the billing code", detail: "Changes 3 files" },
            { label: "Run the tests" },
        ]}/>); },
};
export var Ended = {
    render: function () { return (<StepList aria-label="Import" steps={[
            { label: "Read the file", status: "done" },
            { label: "Check the rows", status: "failed", detail: "Row 12 has no email address" },
            { label: "Save the people", status: "cancelled" },
        ]}/>); },
};
