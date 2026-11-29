import React, { useState } from "react";
import FormField from "../components/formField";
import TextField from "../components/textField";
import Textarea from "../components/textarea";
import Select from "../components/select";
import RadioGroup from "../components/radioGroup";
var meta = {
    title: "Components/FormField",
    component: FormField,
};
export default meta;
var plans = [
    { value: "starter", label: "Starter" },
    { value: "team", label: "Team" },
];
var FieldsDemo = function () {
    var _a = useState(""), name = _a[0], setName = _a[1];
    var _b = useState(""), about = _b[0], setAbout = _b[1];
    var _c = useState("team"), plan = _c[0], setPlan = _c[1];
    var _d = useState("email"), contact = _d[0], setContact = _d[1];
    return (<div style={{ display: "flex", flexDirection: "column", gap: 24, width: 360 }}>
      <FormField id="fields-name" label="Workspace name" help="Shown to everyone in the workspace." required>
        {function (f) { return (<TextField id={f.id} aria-describedby={f["aria-describedby"]} value={name} onChange={function (e) { return setName(e.target.value); }}/>); }}
      </FormField>
      <FormField id="fields-about" label="About" help="One or two sentences.">
        {function (f) { return (<Textarea id={f.id} aria-describedby={f["aria-describedby"]} value={about} onChange={function (e) { return setAbout(e.target.value); }}/>); }}
      </FormField>
      <FormField id="fields-plan" label="Plan" help="You can change it later.">
        {function (f) { return (<Select id={f.id} aria-label="Plan" aria-describedby={f["aria-describedby"]} options={plans} value={plan} onChange={function (v) { return setPlan(v); }}/>); }}
      </FormField>
      <FormField id="fields-contact" label="Contact by" error="Choose how we should reach you.">
        {function (f) { return (<RadioGroup id={f.id} aria-label="Contact by" aria-describedby={f["aria-describedby"]} options={[
                { value: "email", label: "Email" },
                { value: "phone", label: "Phone" },
            ]} selectedValue={contact} onChange={setContact}/>); }}
      </FormField>
      <FormField id="fields-slug" label="Address" error="That address is taken." required>
        {function (f) { return (<TextField id={f.id} aria-describedby={f["aria-describedby"]} aria-invalid={f["aria-invalid"]} value="acme" onChange={function () { }}/>); }}
      </FormField>
    </div>);
};
export var Fields = {
    render: function () { return <FieldsDemo />; },
};
