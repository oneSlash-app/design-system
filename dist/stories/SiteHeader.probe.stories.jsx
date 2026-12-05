import React from "react";
import SiteHeaderLinks from "../cases/site-header/links";
var meta = {
    title: "SiteHeaderCase",
    component: SiteHeaderLinks,
};
export default meta;
// For tests/interactions.spec.ts only: a visitor who is logged in sees 'Open App' in place of 'Log In' and 'Sign Up'
export var LoggedInProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    parameters: { layout: "fullscreen" },
    render: function () { return <SiteHeaderLinks loggedIn/>; },
};
