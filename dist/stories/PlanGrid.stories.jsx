import React from "react";
import PlanGrid from "../components/planGrid";
import Button from "../components/button";
import Tag from "../components/tag";
var meta = {
    title: "Components/PlanGrid",
    component: PlanGrid,
};
export default meta;
// The same plans as the cases 'Pricing section' and 'Plan picker': Acme's Free, Pro and Business.
var signUp = function (name, id) { return (<Button size="medium" type={id === "pro" ? "primary" : "secondary"} state="enabled" label={"Sign Up for ".concat(name)} href={"https://acme.example/sign-up?plan=".concat(id)} fullWidth/>); };
var plans = function (withActions, tag) { return [
    {
        id: "free",
        name: "Free",
        price: "$0",
        period: "per month",
        features: ["3 members", "50 AI agent responses a month", "1 GB of storage"],
        action: withActions ? signUp("Free", "free") : undefined,
    },
    {
        id: "pro",
        name: "Pro",
        price: "$8",
        period: "per member per month",
        tag: tag,
        features: ["Unlimited members", "1,000 AI agent responses a month", "50 GB of storage", "Export to PDF"],
        action: withActions ? signUp("Pro", "pro") : undefined,
        highlight: true,
    },
    {
        id: "business",
        name: "Business",
        price: "$16",
        period: "per member per month",
        features: ["Unlimited members", "10,000 AI agent responses a month", "500 GB of storage", "Export to PDF", "Priority support"],
        action: withActions ? signUp("Business", "business") : undefined,
    },
]; };
var Page = function (_a) {
    var children = _a.children;
    return <div style={{ padding: 24, maxWidth: 1100 }}>{children}</div>;
};
export var BoxesRaised = {
    render: function () { return (<Page>
      <PlanGrid highlight="raised" plans={plans(true, <Tag variant="contained" size="small" label="Save 33%"/>)}/>
    </Page>); },
};
export var BoxesBorder = {
    render: function () { return (<Page>
      <PlanGrid plans={plans(true)}/>
    </Page>); },
};
export var Columns = {
    render: function () { return (<Page>
      <PlanGrid layout="columns" plans={plans(true)}/>
    </Page>); },
};
export var NoActions = {
    render: function () { return (<Page>
      <PlanGrid plans={plans(false)}/>
    </Page>); },
};
// A long price, name and feature for the test that nothing scrolls sideways on a phone
export var LongPrice = {
    tags: ["test-only"],
    render: function () { return (<Page>
      <PlanGrid plans={[
            { id: "a", name: "Enterprise", price: "$1,234,567,890,123,456,789.00/seat/year/billed/annually", period: "Averyveryverylongperiodwithoutanyspaces", features: ["Unlimited members"] },
            { id: "b", name: "Professionalplanforgrowingteamsandorganizations", price: "$8", features: ["Unlimitedmembersandunlimitedguestsandunlimitedprojects"], highlight: true },
        ]}/>
      <PlanGrid layout="columns" plans={[{ id: "c", name: "Enterprisewithsinglesignonandauditlogs", price: "$1234567890123456789012345678901234567890", features: ["Tenthousandagentresponsesamonthwithprioritysupport"] }]}/>
    </Page>); },
};
