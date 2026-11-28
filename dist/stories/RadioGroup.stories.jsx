import React, { useEffect, useRef, useState } from "react";
import RadioGroup from "../components/radioGroup";
var meta = {
    title: "Components/RadioGroup",
    component: RadioGroup,
    argTypes: {
        direction: {
            control: "select",
            options: ["horizontal", "vertical"],
        },
    },
};
export default meta;
var RadioGroupWrapper = function (args) {
    var _a = useState(args.selectedValue || "option1"), selected = _a[0], setSelected = _a[1];
    return (<RadioGroup {...args} selectedValue={selected} onChange={setSelected}/>);
};
export var Vertical = {
    render: function (args) { return <RadioGroupWrapper {...args}/>; },
    args: {
        options: [
            { label: "Option 1", value: "option1" },
            { label: "Option 2", value: "option2" },
            { label: "Option 3", value: "option3" },
        ],
        selectedValue: "option1",
        direction: "vertical",
    },
};
export var Horizontal = {
    render: function (args) { return <RadioGroupWrapper {...args}/>; },
    args: {
        options: [
            { label: "Small", value: "small" },
            { label: "Medium", value: "medium" },
            { label: "Large", value: "large" },
        ],
        selectedValue: "medium",
        direction: "horizontal",
    },
};
export var PaymentOptions = {
    render: function (args) { return <RadioGroupWrapper {...args}/>; },
    args: {
        options: [
            { label: "Credit Card", value: "credit" },
            { label: "PayPal", value: "paypal" },
            { label: "Bank Transfer", value: "bank" },
        ],
        selectedValue: "credit",
        direction: "vertical",
    },
};
// A group with no visible heading still needs a name for a screen reader.
export var Labelled = {
    render: function (args) { return <RadioGroupWrapper {...args}/>; },
    args: {
        "aria-label": "Category",
        options: [
            { label: "Work", value: "work" },
            { label: "Personal", value: "personal" },
            { label: "Other", value: "other" },
        ],
        selectedValue: "work",
        direction: "vertical",
    },
};
// Each option is a bordered card that is the radio's label. The selected card has the accent border.
export var Cards = {
    render: function (args) { return <RadioGroupWrapper {...args}/>; },
    args: {
        "aria-label": "Plan",
        variant: "card",
        options: [
            { label: "Starter", secondLabel: "For one person", value: "starter" },
            { label: "Team", secondLabel: "Shared workspace and agents", value: "team", badge: "Recommended" },
            { label: "Enterprise", secondLabel: "Talk to us", value: "enterprise", disabled: true },
        ],
        selectedValue: "team",
    },
};
// Keyboard focus on the selected card (where Tab lands): a ring just outside the card, and the accent border stays. The radio mark keeps its outline.
export var CardFocused = {
    render: function (args) {
        var Focused = function () {
            var ref = useRef(null);
            useEffect(function () {
                var _a, _b;
                (_b = (_a = ref.current) === null || _a === void 0 ? void 0 : _a.querySelector('input[value="team"]')) === null || _b === void 0 ? void 0 : _b.focus();
            }, []);
            return (<div ref={ref}>
          <RadioGroupWrapper {...args}/>
        </div>);
        };
        return <Focused />;
    },
    args: {
        "aria-label": "Plan",
        variant: "card",
        options: [
            { label: "Starter", secondLabel: "For one person", value: "starter" },
            { label: "Team", secondLabel: "Shared workspace and agents", value: "team", badge: "Recommended" },
        ],
        selectedValue: "team",
    },
};
