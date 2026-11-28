var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import React, { useState } from "react";
import Composer from "../components/composer";
import IconButton from "../components/iconButton";
import Tag from "../components/tag";
import Alert from "../components/alert";
import Button from "../components/button";
import { Cluster } from "../components/layout";
var meta = {
    title: "Components/Composer",
    component: Composer,
    decorators: [
        function (Story) { return (<div style={{ maxWidth: "560px" }}>
        <Story />
      </div>); },
    ],
};
export default meta;
// The caller owns the value and clears it once the message is taken
function Box(_a) {
    var _b = _a.initial, initial = _b === void 0 ? "" : _b, props = __rest(_a, ["initial"]);
    var _c = useState(initial), value = _c[0], setValue = _c[1];
    return (<Composer id="story-composer" aria-label="Message Acme Agent" placeholder="Message Acme Agent" value={value} onChange={setValue} onSubmit={function () { return setValue(""); }} {...props}/>);
}
var tools = (<>
    <IconButton color="iconOnly" state="enabled" size="small" iconName="Paperclip" ariaLabel="Attach Files"/>
    <IconButton color="iconOnly" state="enabled" size="small" iconName="AtSign" ariaLabel="Mention"/>
  </>);
export var Empty = { render: function () { return <Box />; } };
export var WithText = {
    render: function () { return <Box initial={"Can you check the numbers in the Q3 plan?\nThe March rows look off."}/>; },
};
export var WithTools = { render: function () { return <Box tools={tools} initial="Here is the sheet."/>; } };
export var WithAttachments = {
    render: function () { return (<Box tools={tools} initial="Both files are attached." above={<Cluster gap="small">
          <Tag variant="contained" size="medium" label="q3-plan.xlsx" iconName="FileSpreadsheet"/>
          <Tag variant="contained" size="medium" label="notes.pdf" iconName="FileText"/>
        </Cluster>}/>); },
};
export var Stop = { render: function () { return <Box tools={tools} onStop={function () { }}/>; } };
export var Disabled = {
    render: function () { return (<Box disabled tools={<IconButton color="iconOnly" state="disabled" size="small" iconName="Paperclip" ariaLabel="Attach Files"/>} above={<Alert variant="inline" type="info" message="You have used all of today's messages to Acme Agent." autoDismiss={false}/>}/>); },
};
// Editing a sent message: Cancel and Save take the send control's place; Enter still saves
export var WithActions = {
    render: function () { return (<Box initial="The totals match the sheet." actions={<Cluster gap="small">
          <Button size="small" type="secondary" state="enabled" label="Cancel"/>
          <Button size="small" type="primary" state="enabled" label="Save"/>
        </Cluster>}/>); },
};
