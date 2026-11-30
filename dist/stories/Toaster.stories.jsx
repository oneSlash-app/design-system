import React, { useEffect, useRef } from "react";
import Toaster, { toast, dismissToast } from "../components/toaster";
import Button from "../components/button";
var meta = {
    title: "Components/Toaster",
    component: Toaster,
};
export default meta;
// Opens three toasts on first render and closes every toast it opened when the story unmounts
var StackDemo = function () {
    var ids = useRef([]);
    var show = function (input) { return ids.current.push(toast(input)); };
    useEffect(function () {
        show({ type: "success", message: "Q3 plan deleted" });
        show({ type: "info", message: "Sync runs every hour", secondMessage: "The next one starts at 1:00 PM." });
        show({ type: "error", message: "Could not upload photo.jpg" });
        return function () {
            ids.current.forEach(dismissToast);
            ids.current = [];
        };
    }, []);
    return (<div>
      <Button size="medium" type="primary" state="enabled" label="Show a toast" onClickButton={function () { return show({ type: "success", message: "Invite sent" }); }}/>
      <Toaster />
    </div>);
};
export var Stack = {
    render: function () { return <StackDemo />; },
};
var AnnouncerProbeDemo = function (_a) {
    var onMount = _a.onMount;
    var ids = useRef([]);
    var show = function (input) { return ids.current.push(toast(input)); };
    useEffect(function () {
        if (onMount)
            show({ type: "success", message: "Workspace ready" });
        return function () {
            ids.current.forEach(dismissToast);
            ids.current = [];
        };
    }, [onMount]);
    return (<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
      <Button size="small" type="secondary" state="enabled" label="One Toast" onClickButton={function () { return show({ type: "success", message: "Invite sent" }); }}/>
      <Button size="small" type="secondary" state="enabled" label="Three Toasts" onClickButton={function () {
            show({ type: "success", message: "Q3 plan deleted" });
            show({ type: "info", message: "Sync runs every hour", secondMessage: "The next one starts at 1:00 PM." });
            show({ type: "warning", message: "Two seats left" });
        }}/>
      <Button size="small" type="secondary" state="enabled" label="Same Toast Twice" onClickButton={function () { show("Copied"); show("Copied"); }}/>
      <Button size="small" type="secondary" state="enabled" label="Error Toast" onClickButton={function () { return show({ type: "error", message: "Could not upload photo.jpg" }); }}/>
      <Toaster />
    </div>);
};
export var AnnouncerProbe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    args: { onMount: false },
    render: function (args) { return <AnnouncerProbeDemo {...args}/>; },
};
