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
import React, { useState } from "react";
import DateField from "../components/dateField";
import Paragraph from "../components/paragraph";
import { Stack } from "../components/layout";
import { todayIso } from "../internal/date";
var meta = {
    title: "Components/DateField",
    component: DateField,
};
export default meta;
function ExpiryBox() {
    var _a = useState(""), value = _a[0], setValue = _a[1];
    return (<div style={{ maxWidth: "360px" }}>
      <DateField id="expiry" label="Expiry date" value={value} onChange={setValue} min={todayIso()}/>
    </div>);
}
// A date from today on, typed or picked. The play opens the calendar, so the shots show it open (also at 375px).
export var Expiry = {
    tags: ["shell"],
    render: function () { return <ExpiryBox />; },
    play: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var _c;
        var canvasElement = _b.canvasElement;
        return __generator(this, function (_d) {
            (_c = canvasElement.querySelector("#expiry-choose")) === null || _c === void 0 ? void 0 : _c.click();
            return [2 /*return*/];
        });
    }); },
};
function Birth() {
    var _a = useState("1990-04-12"), value = _a[0], setValue = _a[1];
    return (<div style={{ maxWidth: "360px" }}>
      <DateField id="birth" label="Date of birth" value={value} onChange={setValue} max={todayIso()} calendar={false}/>
    </div>);
}
// Typed only, for a date years away, where paging a calendar would take too long
export var Typed = {
    render: function () { return <Birth />; },
};
// Test-only: an expiry date from today on, and a line that prints the last onChange value
function Probe() {
    var _a = useState(""), value = _a[0], setValue = _a[1];
    var _b = useState("(none)"), last = _b[0], setLast = _b[1];
    var _c = useState("(none)"), error = _c[0], setError = _c[1];
    return (<Stack gap="large">
      <DateField id="probe" label="Expiry date" value={value} min={todayIso()} onChange={function (v, detail) {
            var _a;
            setValue(v);
            setLast(v === "" ? "(empty)" : v);
            setError((_a = detail.error) !== null && _a !== void 0 ? _a : "(null)");
        }}/>
      <Paragraph>
        Last change: <span data-testid="last">{last}</span>. Error: <span data-testid="error">{error}</span>
      </Paragraph>
    </Stack>);
}
export var DateFieldProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Probe />; },
};
// Test-only: the field inside a form; the submit prints the value the form's state holds
function FormProbe() {
    var _a = useState(""), value = _a[0], setValue = _a[1];
    var _b = useState("(none)"), submitted = _b[0], setSubmitted = _b[1];
    return (<form onSubmit={function (e) {
            e.preventDefault();
            setSubmitted(value === "" ? "(empty)" : value);
        }}>
      <Stack gap="large">
        <DateField id="form-date" label="Start date" value={value} onChange={setValue}/>
        <button type="submit">Save</button>
        <Paragraph>
          Submitted: <span data-testid="submitted">{submitted}</span>
        </Paragraph>
      </Stack>
    </form>);
}
export var DateFieldFormProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <FormProbe />; },
};
// Test-only: the field at the bottom of a long page
function LowProbe() {
    var _a = useState(""), value = _a[0], setValue = _a[1];
    return (<div>
      <div style={{ height: "1600px" }}/>
      <div style={{ maxWidth: "360px" }}>
        <DateField id="low" label="Expiry date" value={value} onChange={setValue}/>
      </div>
      <div style={{ height: "400px" }}/>
    </div>);
}
export var DateFieldLowProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <LowProbe />; },
};
