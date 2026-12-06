import React from "react";
import KeyCap from "../components/keyCap";
import Paragraph from "../components/paragraph";
import { Cluster, Stack } from "../components/layout";
var meta = {
    title: "Components/KeyCap",
    component: KeyCap,
    argTypes: {
        size: { control: "select", options: ["small", "medium"] },
    },
};
export default meta;
export var Small = {
    args: { keys: ["Cmd", "Shift", "Z"] },
};
export var Medium = {
    args: { keys: ["Ctrl", "Enter"], size: "medium" },
};
// A row of a shortcut list: the action, then its keys
export var InARow = {
    render: function () { return (<Stack gap="small">
      <Cluster justify="between" gap="medium">
        <Paragraph size="body2" measure="none">Undo</Paragraph>
        <KeyCap keys={["Cmd", "Z"]}/>
      </Cluster>
      <Cluster justify="between" gap="medium">
        <Paragraph size="body2" measure="none">Move up a row</Paragraph>
        <Cluster gap="small">
          <KeyCap keys={["Up"]}/>
          <Paragraph size="caption" tone="secondary" measure="none">or</Paragraph>
          <KeyCap keys={["K"]}/>
        </Cluster>
      </Cluster>
    </Stack>); },
    decorators: [function (Story) { return <div style={{ width: 360 }}><Story /></div>; }],
};
