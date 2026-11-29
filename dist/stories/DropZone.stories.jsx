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
import DropZone from "../components/dropZone";
import FormField from "../components/formField";
import Paragraph from "../components/paragraph";
import UserImage from "../components/userImage";
import { Stack } from "../components/layout";
var meta = {
    title: "Components/DropZone",
    component: DropZone,
};
export default meta;
var MB = 1024 * 1024;
// The caller turns each reason into words and shows them under the zone
function say(rejections) {
    var first = rejections[0];
    if (first.reason === "type")
        return "".concat(first.name, " is not a JPG, PNG or WebP picture.");
    if (first.reason === "size")
        return "".concat(first.name, " is over 5 MB.");
    return "Choose one picture at a time.";
}
function PictureBox() {
    var _a = useState(), error = _a[0], setError = _a[1];
    var _b = useState(), name = _b[0], setName = _b[1];
    return (<div style={{ maxWidth: "420px" }}>
      <FormField id="picture" label="Profile picture" error={error} help={name ? "Chosen: ".concat(name) : undefined}>
        {function (f) { return (<DropZone id="picture-zone" aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} status={error} label="Drop a picture here" hint="JPG, PNG or WebP, up to 5 MB" accept={["image/jpeg", "image/png", "image/webp"]} maxBytes={5 * MB} onFiles={function (files) {
                setError(undefined);
                setName(files[0].name);
            }} onReject={function (r) { return setError(say(r)); }}/>); }}
      </FormField>
    </div>);
}
// One picture. A drop or the Choose File button; a wrong file shows its reason under the zone.
export var Picture = {
    tags: ["shell"],
    render: function () { return <PictureBox />; },
};
// Several files, up to five
export var Files = {
    tags: ["shell"],
    render: function () { return (<div style={{ maxWidth: "420px" }}>
      <DropZone id="files-zone" label="Drop files here" hint="PDF or text, up to 10 MB each, five at most" accept={[".pdf", ".txt"]} maxBytes={10 * MB} multiple maxFiles={5} onFiles={function () { }}/>
    </div>); },
};
// A row with the current picture, the Button and the hint. The whole row takes a drop.
export var Compact = {
    tags: ["shell"],
    render: function () { return (<div style={{ maxWidth: "420px" }}>
      <DropZone id="compact-zone" label="Profile picture" size="compact" hint="JPG or PNG, up to 5 MB" accept={["image/jpeg", "image/png"]} maxBytes={5 * MB} onFiles={function () { }}>
        <UserImage userHandle="Dana Lee" size={48} decorative/>
      </DropZone>
    </div>); },
};
export var Disabled = {
    render: function () { return (<div style={{ maxWidth: "420px" }}>
      <DropZone id="disabled-zone" label="Drop a picture here" hint="Uploads are paused" disabled onFiles={function () { }}/>
    </div>); },
};
// The play drags a file over the zone, so the shot shows the drag state
var dragOver = function (canvasElement, selector) {
    var _a;
    var transfer = new DataTransfer();
    transfer.items.add(new File(["x"], "photo.png", { type: "image/png" }));
    (_a = canvasElement.querySelector(selector)) === null || _a === void 0 ? void 0 : _a.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true, dataTransfer: transfer }));
};
export var Dragging = {
    tags: ["shell"],
    render: function () { return (<div style={{ maxWidth: "420px" }}>
      <DropZone id="drag-zone" label="Drop a picture here" hint="JPG, PNG or WebP, up to 5 MB" accept={["image/*"]} onFiles={function () { }}/>
    </div>); },
    play: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var canvasElement = _b.canvasElement;
        return __generator(this, function (_c) {
            return [2 /*return*/, dragOver(canvasElement, "#drag-zone")];
        });
    }); },
};
export var DraggingCompact = {
    render: function () { return (<div style={{ maxWidth: "420px" }}>
      <DropZone id="drag-compact" label="Profile picture" size="compact" hint="JPG or PNG, up to 5 MB" onFiles={function () { }}>
        <UserImage userHandle="Dana Lee" size={48} decorative/>
      </DropZone>
    </div>); },
    play: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var canvasElement = _b.canvasElement;
        return __generator(this, function (_c) {
            return [2 /*return*/, dragOver(canvasElement, "#drag-compact")];
        });
    }); },
};
// Test-only: prints the last call of each callback. Args (`multiple:!true`, `disabled:!true`) come from the URL.
function Probe(_a) {
    var multiple = _a.multiple, disabled = _a.disabled;
    var _b = useState("(none)"), files = _b[0], setFiles = _b[1];
    var _c = useState("(none)"), rejected = _c[0], setRejected = _c[1];
    var _d = useState(0), calls = _d[0], setCalls = _d[1];
    return (<Stack gap="large">
      <DropZone id="probe" label="Drop a picture here" hint="PNG, up to 1 KB" accept={["image/png"]} maxBytes={1024} multiple={multiple} maxFiles={multiple ? 5 : undefined} disabled={disabled} onFiles={function (f) {
            setCalls(function (c) { return c + 1; });
            setFiles(f.map(function (x) { return x.name; }).join(", "));
        }} onReject={function (r) { return setRejected(r.map(function (x) { return "".concat(x.name, ":").concat(x.reason); }).join(", ")); }}/>
      <Paragraph>
        Files: <span data-testid="files">{files}</span>. Calls: <span data-testid="calls">{calls}</span>. Rejected: <span data-testid="rejected">{rejected}</span>
      </Paragraph>
    </Stack>);
}
export var DropZoneProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function (_args, _a) {
        var args = _a.args;
        return <Probe {...args}/>;
    },
    args: { multiple: false, disabled: false },
};
