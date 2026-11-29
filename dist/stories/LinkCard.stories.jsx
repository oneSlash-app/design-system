import React from "react";
import LinkCard from "../components/linkCard";
var meta = {
    title: "Components/LinkCard",
    component: LinkCard,
    decorators: [function (Story) { return <div style={{ width: 640, maxWidth: "100%" }}><Story /></div>; }],
};
export default meta;
// The drawing the message-attachments example uses stands in for a photo.
var hillside = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23dfe9f2'/%3E%3Ccircle cx='120' cy='32' r='14' fill='%23f2c46d'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%232f6b4f'/%3E%3C/svg%3E";
// An image on top with a description; next to it a card that opens a new tab.
export var WithImage = {
    render: function () { return (<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
      <LinkCard href="/guides/launch" title="Plan a launch" description="Set the dates, share the brief and track every task in one place." caption="Guide" image={{ src: hillside, alt: "" }}/>
      <LinkCard href="https://acme.example/changelog" title="What is new" description="Every change to Acme, newest first." caption="acme.example" external/>
    </div>); },
};
