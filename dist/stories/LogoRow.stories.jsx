var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import React from "react";
import LogoRow from "../components/logoRow";
var meta = {
    title: "Components/LogoRow",
    component: LogoRow,
};
export default meta;
// Simple shapes stand in for marks. A real page passes the logos of its customers.
var shapes = [
    <circle key="c" cx="12" cy="12" r="9"/>,
    <rect key="r" x="4" y="4" width="16" height="16" rx="3"/>,
    <path key="t" d="M12 3 22 21H2Z"/>,
    <path key="d" d="M12 2 22 12 12 22 2 12Z"/>,
    <path key="p" d="M12 2 21 8V16L12 22 3 16V8Z"/>,
    <path key="s" d="M12 2 14.9 8.9 22 9.6 16.7 14.4 18.2 21.5 12 17.8 5.8 21.5 7.3 14.4 2 9.6 9.1 8.9Z"/>,
];
var mark = function (n) { return (<svg width={28} height={28} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    {shapes[n % shapes.length]}
  </svg>); };
var names = ["Kestrelby", "Velloway", "Paperline", "Harbor & Co", "Fernway", "Quillbase", "Tallow", "Dunmarrow", "Larkwend", "Pinecrest", "Pellisand", "Orrowick", "Cobalt Row"];
var items = function (count) { return names.slice(0, count).map(function (name, i) { return ({ logo: mark(i), name: name }); }); };
var Page = function (_a) {
    var children = _a.children;
    return <div style={{ padding: 24, maxWidth: 1100 }}>{children}</div>;
};
export var Wrap = {
    render: function () { return (<Page>
      <LogoRow items={items(13)}/>
    </Page>); },
};
export var Boxed = {
    render: function () { return (<Page>
      <LogoRow layout="boxed" items={items(4)}/>
    </Page>); },
};
export var Ruled = {
    render: function () { return (<Page>
      <LogoRow layout="ruled" items={items(6)}/>
    </Page>); },
};
// Long names and a link, for the test that nothing scrolls sideways on a phone
export var LongNames = {
    tags: ["test-only"],
    render: function () { return (<Page>
      <LogoRow layout="ruled" items={[
            { logo: mark(0), name: "Kestrelbyindustrialholdingsinternational", href: "https://example.com/kestrelby" },
            { logo: mark(1), name: "Velloway" },
            { logo: mark(2), name: "Paperlinestationeryandprintingcompany" },
        ]}/>
      <LogoRow items={[{ logo: mark(3), name: "Harborandcompanyshippingandfreightlogistics" }]}/>
    </Page>); },
};
// Ruled at a phone's width: three across, two rows
export var RuledPhone = {
    name: "Ruled, phone",
    tags: ["phone"],
    render: function () { return (<Page>
      <LogoRow layout="ruled" items={items(6)}/>
    </Page>); },
};
// Every item a link, for the test that the focus ring is not cut at the edges
export var LinkedRuled = {
    tags: ["test-only"],
    render: function () { return (<Page>
      <LogoRow layout="ruled" items={items(6).map(function (item) { return (__assign(__assign({}, item), { href: "https://example.com/".concat(item.name.toLowerCase().replace(/\W+/g, "-")) })); })}/>
    </Page>); },
};
