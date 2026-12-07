var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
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
import React, { useEffect, useRef, useState } from "react";
import PeoplePicker from "../components/peoplePicker";
import TextField from "../components/textField";
import { Stack } from "../components/layout";
var meta = {
    title: "Components/PeoplePicker",
    component: PeoplePicker,
    decorators: [function (Story) { return <div style={{ width: 420, minHeight: 200 }}><Story /></div>; }],
};
export default meta;
var people = [
    { id: "dana", name: "Dana Lee", email: "dana@acme.example", unavailable: "Has access" },
    { id: "ben", name: "Ben Carter", email: "ben@acme.example" },
    { id: "mia", name: "Mia Park", email: "mia@acme.example" },
    { id: "leo", name: "Leo Grant", email: "leo@acme.example" },
    { id: "ana", name: "Ana Silva", email: "ana@acme.example" },
];
var mia = people[2];
var leo = people[3];
var ada = { id: "ada@example.com", name: "ada@example.com", email: "ada@example.com", isAddress: true };
function Demo(_a) {
    var _b = _a.startValue, startValue = _b === void 0 ? [] : _b, _c = _a.startQuery, startQuery = _c === void 0 ? "" : _c, _d = _a.focus, focus = _d === void 0 ? false : _d, rest = __rest(_a, ["startValue", "startQuery", "focus"]);
    var _e = useState(startValue), value = _e[0], setValue = _e[1];
    var _f = useState(startQuery), query = _f[0], setQuery = _f[1];
    var field = useRef(null);
    useEffect(function () {
        var _a;
        if (focus)
            (_a = field.current) === null || _a === void 0 ? void 0 : _a.focus();
    }, [focus]);
    return (<PeoplePicker ref={field} id="people-picker-story" label="Name or email" helperText="They get an email with a link to this report." people={people} value={value} onChange={setValue} query={query} onQueryChange={setQuery} {...rest}/>);
}
// Only people in `people` can be picked
export var Default = {
    render: function () { return <Demo />; },
};
// A chip per person picked. An address that is not a member shows an @ mark in place of a face.
export var Picked = {
    render: function () { return <Demo allowEmail startValue={[mia, ada]}/>; },
};
// The first letters open the list. A person who cannot be picked shows greyed, with the reason.
export var ListOpen = {
    render: function () { return <Demo allowEmail startValue={[mia, ada]} startQuery="le" focus/>; },
};
// With `allowEmail`, an address that matches no one is a row of its own
export var NewAddress = {
    render: function () { return <Demo allowEmail emailNote="Not in Acme. They get an invite." startQuery="ada@example.com" focus/>; },
};
export var NoMatch = {
    render: function () { return <Demo startQuery="zed" focus/>; },
};
// After one Backspace in an empty field: focus is on the last chip, and a second press removes it
export var LastChipFocused = {
    render: function () { return <Demo startValue={[mia, leo]}/>; },
    play: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var input;
        var canvasElement = _b.canvasElement;
        return __generator(this, function (_c) {
            input = canvasElement.querySelector("input");
            input === null || input === void 0 ? void 0 : input.focus();
            input === null || input === void 0 ? void 0 : input.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
            return [2 /*return*/];
        });
    }); },
};
// The chips wrap, and the field grows
export var ManyPicked = {
    render: function () { return <Demo allowEmail startValue={[mia, leo, people[1], people[4], ada]}/>; },
};
export var WithError = {
    render: function () { return <Demo startValue={[mia]} startQuery="zed" error errorText="Enter the name of a person in Acme, or an email address."/>; },
};
export var ReadOnly = {
    render: function () { return <Demo startValue={[mia, leo]} readOnly/>; },
};
export var Disabled = {
    render: function () { return <Demo startValue={[mia, leo]} disabled/>; },
};
// The field box matches TextField: the same height, line and radius
export var BesideTextField = {
    render: function () { return (<Stack gap="medium">
      <Demo placeholder="Type a name" helperText={undefined}/>
      <TextField id="people-picker-story-text" label="Message" value="" placeholder="Type a name" onChange={function () { }}/>
    </Stack>); },
};
