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
import React from "react";
import BarChart from "../components/barChart";
var meta = {
    title: "Components/BarChart",
    component: BarChart,
    decorators: [
        function (Story) { return (<div style={{ maxWidth: "640px" }}>
        <Story />
      </div>); },
    ],
};
export default meta;
var week = [
    { label: "Nov 10", value: 40 },
    { label: "Nov 11", value: 52 },
    { label: "Nov 12", value: 47 },
    { label: "Nov 13", value: 61 },
    { label: "Nov 14", value: 58 },
    { label: "Nov 15", value: 66 },
    { label: "Nov 16", value: 72 },
];
// Oct 18 to Nov 16, 2026. Oct 25 and Nov 8 have no data.
var monthValues = [
    31, 28, 35, 40, 38, 22, 19, null, 36, 41, 39, 44, 30, 26, 37, 45, 43, 48, 51, 33, 29, null, 49, 52, 47, 61, 58, 66, 72, 54,
];
var month = monthValues.map(function (value, i) {
    var day = new Date(Date.UTC(2026, 9, 18 + i));
    var label = "".concat(day.toLocaleString("en-US", { month: "short", timeZone: "UTC" }), " ").concat(day.getUTCDate());
    return { label: label, value: value };
});
export var Week = {
    render: function () { return (<BarChart id="week" title="Comments this week" summary="Comments rose from 40 on Nov 10 to 72 on Nov 16." data={week} unit="comments"/>); },
};
export var Month = {
    tags: ["shell"],
    render: function () { return (<BarChart id="month" title="Comments this month" summary="Comments grew from about 30 a day in late October to 54 on Nov 16. Oct 25 and Nov 8 have no data." data={month} unit="comments"/>); },
};
export var Empty = {
    render: function () { return (<BarChart id="empty" title="Comments this week" summary="No comments were counted this week." data={week.map(function (d) { return (__assign(__assign({}, d), { value: null })); })} unit="comments"/>); },
};
export var Loading = {
    render: function () { return (<BarChart id="loading" title="Comments this week" summary="Comments per day, Nov 10 to Nov 16." data={[]} unit="comments" loading/>); },
};
// The plot has focus and ArrowLeft has highlighted the last bar
export var Highlighted = {
    render: function () { return (<BarChart id="highlighted" title="Comments this week" summary="Comments rose from 40 on Nov 10 to 72 on Nov 16." data={week} unit="comments"/>); },
    play: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var plot;
        var canvasElement = _b.canvasElement;
        return __generator(this, function (_c) {
            plot = canvasElement.querySelector("#highlighted [role='group']");
            plot === null || plot === void 0 ? void 0 : plot.focus();
            plot === null || plot === void 0 ? void 0 : plot.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
            return [2 /*return*/];
        });
    }); },
};
