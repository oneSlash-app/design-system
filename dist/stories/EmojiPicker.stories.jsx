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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useState } from "react";
import EmojiPicker from "../components/emojiPicker";
import IconButton from "../components/iconButton";
import Popover from "../components/popover";
import Paragraph from "../components/paragraph";
import { Cluster } from "../components/layout";
var meta = {
    title: "Components/EmojiPicker",
    component: EmojiPicker,
};
export default meta;
// An 'Add reaction' button opens the picker in a Popover; a pick closes it and focus returns to the button.
// The line beside it counts the picks.
function ReactionBox() {
    var _a = useState(null), anchor = _a[0], setAnchor = _a[1];
    var _b = useState(false), open = _b[0], setOpen = _b[1];
    var _c = useState([]), picks = _c[0], setPicks = _c[1];
    var last = picks[picks.length - 1];
    return (<Cluster gap="small">
      <IconButton id="add-reaction" color="iconOnly" state={open ? "selected" : "enabled"} size="medium" iconName="SmilePlus" ariaLabel="Add reaction" aria-haspopup="dialog" aria-expanded={open} onClick={function (e) {
            setAnchor(e.currentTarget);
            setOpen(!open);
        }}/>
      <Paragraph>
        Picks: <span data-testid="picks">{picks.length}</span>. Last: <span data-testid="last">{last ? last.name : "none"}</span>
      </Paragraph>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <EmojiPicker id="reaction" selected={["👍"]} onPick={function (emoji) {
            setPicks(function (p) { return __spreadArray(__spreadArray([], p, true), [emoji], false); });
            setOpen(false);
        }}/>
      </Popover>
    </Cluster>);
}
// The play opens the picker, so the shots show it open (also at 375px)
export var InPopover = {
    tags: ["shell"],
    render: function () { return <ReactionBox />; },
    play: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var _c;
        var canvasElement = _b.canvasElement;
        return __generator(this, function (_d) {
            (_c = canvasElement.querySelector("#add-reaction")) === null || _c === void 0 ? void 0 : _c.click();
            return [2 /*return*/];
        });
    }); },
};
