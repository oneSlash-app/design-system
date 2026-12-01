import React, { useState } from "react";
import TextField from "../components/textField";
import Button from "../components/button";
import { Stack } from "../components/layout";
var meta = {
    title: "Components/TextField",
    component: TextField,
    argTypes: {
        label: { control: "text" },
        disabled: { control: "boolean" },
        error: { control: "boolean" },
        required: { control: "boolean" },
        multiline: { control: "boolean" },
        maxRows: { control: "number" },
        size: {
            control: "select",
            options: ["large", "medium", "small", "tiny"],
        },
        type: {
            control: "select",
            options: ["text", "password", "email", "number", "tel", "url", "search"],
        },
    },
};
export default meta;
var TextFieldWrapper = function (args) {
    var _a = useState(args.value || ""), value = _a[0], setValue = _a[1];
    return (<TextField {...args} value={value} onChange={function (e) { return setValue(e.target.value); }}/>);
};
export var Default = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "default-textfield",
        label: "Label",
        value: "",
        size: "medium",
    },
};
export var WithValue = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "with-value-textfield",
        label: "Name",
        value: "John Doe",
        size: "medium",
    },
};
export var Disabled = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "disabled-textfield",
        label: "Disabled Field",
        value: "Cannot edit",
        disabled: true,
        size: "medium",
    },
};
export var WithError = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "error-textfield",
        label: "Required Field",
        value: "",
        error: true,
        size: "medium",
    },
};
export var HelperText = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "helper-textfield",
        label: "Password",
        type: "password",
        value: "",
        helperText: "Use at least 8 characters.",
        size: "medium",
    },
};
export var LargeSize = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "large-textfield",
        label: "Large Input",
        value: "",
        size: "large",
    },
};
export var SmallSize = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "small-textfield",
        label: "Small Input",
        value: "",
        size: "small",
    },
};
export var Multiline = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "multiline-textfield",
        label: "Description",
        value: "",
        multiline: true,
        maxRows: 4,
        size: "medium",
    },
};
export var AllSizes = {
    render: function () { return (<div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "300px" }}>
      <TextFieldWrapper id="size-small" label="Small" size="small"/>
      <TextFieldWrapper id="size-medium" label="Medium" size="medium"/>
      <TextFieldWrapper id="size-large" label="Large" size="large"/>
    </div>); },
};
export var Email = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "email-textfield",
        label: "Email",
        value: "",
        type: "email",
        placeholder: "you@example.com",
        size: "medium",
    },
};
export var Password = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "password-textfield",
        label: "Password",
        value: "",
        type: "password",
        placeholder: "Enter your password",
        size: "medium",
    },
};
export var Required = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "required-textfield",
        label: "Username",
        value: "",
        required: true,
        placeholder: "Required field",
        size: "medium",
    },
};
export var Number = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "number-textfield",
        label: "Phone Number",
        value: "",
        type: "tel",
        placeholder: "123-456-7890",
        size: "medium",
    },
};
// `name` and `autoComplete` let the browser autofill a login form; `tabIndex` reaches the input too
export var Autofill = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "autofill-textfield",
        label: "Username",
        value: "",
        name: "username",
        autoComplete: "username",
        tabIndex: 0,
        size: "medium",
    },
};
// `maxLength`, `minLength` and `spellCheck` reach the <input>: the browser enforces them
export var LengthLimits = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "length-textfield",
        label: "Display name (3 to 20 characters)",
        value: "Viskit",
        minLength: 3,
        maxLength: 20,
        spellCheck: false,
        size: "medium",
    },
};
// `readOnly` keeps the normal colors; the text can be focused and selected but not changed
export var ReadOnly = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "readonly-textfield",
        label: "Invite link",
        value: "https://acme.example.com/invite/4f9k2",
        readOnly: true,
        size: "medium",
    },
};
// A search field has no visible label, so `aria-label` names it. `role="combobox"` with `aria-expanded`,
// `aria-controls` and `aria-activedescendant` points it at a list under it, as in a quick switcher.
export var SearchWithName = {
    render: function (args) { return <TextFieldWrapper {...args}/>; },
    args: {
        id: "search-textfield",
        type: "search",
        "aria-label": "Search invoices",
        placeholder: "Search invoices",
        value: "",
        size: "medium",
    },
};
function RefFocusView(_a) {
    var multiline = _a.multiline;
    var ref = React.useRef(null);
    var _b = useState("Roadmap"), value = _b[0], setValue = _b[1];
    return (<Stack gap="medium" align="start">
      <TextField ref={ref} id="ref-textfield" label="Search pages" value={value} multiline={multiline} onChange={function (e) { return setValue(e.target.value); }}/>
      <Button size="medium" type="secondary" state="enabled" label="Clear search" onClickButton={function () {
            var _a;
            setValue("");
            (_a = ref.current) === null || _a === void 0 ? void 0 : _a.focus();
        }}/>
    </Stack>);
}
// A ref reaches the <input>, so a button can clear the field and put focus back in it
export var RefFocus = {
    render: function () { return <RefFocusView />; },
};
