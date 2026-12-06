'use client';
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
import React, { useEffect, useRef, useState } from 'react';
import { copyText } from '../internal/copyField';
import Button from './button';
import { focusRing } from './sharedStyles';
/**
 * Code in a figure: a visible label, a Copy button at the end of the label row, and the code on the panel
 * surface. A long line scrolls inside the code, a named region a keyboard can focus and scroll; the page never
 * does. "Copied" shows only after the browser accepted the text; otherwise a line says to copy by hand.
 * With `wrap` the block is still a Tab stop, so use `wrap` only for short blocks, or give a long one `maxRows`.
 * No highlighting and no line numbers. One line to paste is a `CopyField`.
 */
export default function CodeBlock(_a) {
    var _this = this;
    var code = _a.code, label = _a.label, language = _a.language, _b = _a.wrap, wrap = _b === void 0 ? false : _b, maxRows = _a.maxRows, _c = _a.copyLabel, copyLabel = _c === void 0 ? 'Copy' : _c, _d = _a.copiedLabel, copiedLabel = _d === void 0 ? 'Copied' : _d, _e = _a.framed, framed = _e === void 0 ? false : _e, id = _a.id;
    var _f = useState(false), copied = _f[0], setCopied = _f[1];
    var _g = useState(false), blocked = _g[0], setBlocked = _g[1];
    var timer = useRef(undefined);
    var mounted = useRef(false);
    useEffect(function () {
        mounted.current = true;
        return function () {
            mounted.current = false;
            clearTimeout(timer.current);
        };
    }, []);
    var handleCopy = function () { return __awaiter(_this, void 0, void 0, function () {
        var ok;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, copyText(typeof navigator === 'undefined' ? undefined : navigator.clipboard, code)];
                case 1:
                    ok = _a.sent();
                    if (!mounted.current)
                        return [2 /*return*/];
                    clearTimeout(timer.current);
                    setBlocked(!ok);
                    setCopied(ok);
                    if (ok)
                        timer.current = setTimeout(function () { return setCopied(false); }, 2000);
                    return [2 /*return*/];
            }
        });
    }); };
    var blockedId = "".concat(id, "-blocked");
    return (<figure className="m-0 grid w-full min-w-0 max-w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
      <figcaption className="min-w-0 break-words text-caption text-fg-secondary">
        {label}
        {language && <span className="ml-2 text-caption text-fg-secondary">{language}</span>}
      </figcaption>
      <div className="flex-shrink-0">
        <Button size="small" type="tertiary" state="enabled" label={copied ? copiedLabel : copyLabel} aria-label={"".concat(copied ? copiedLabel : copyLabel, " ").concat(label)} aria-describedby={blocked ? blockedId : undefined} onClickButton={handleCopy}/>
      </div>
      <pre id={"".concat(id, "-code")} tabIndex={0} role="region" aria-label={label} 
    // The height of that many lines plus the p-medium above and below them
    style={maxRows ? { maxHeight: "calc(".concat(maxRows, "lh + 2 * var(--os-spacing-medium))") } : undefined} className={"col-span-2 m-0 max-w-full ".concat(maxRows ? 'overflow-auto' : 'overflow-x-auto', " rounded-control bg-background-panel ").concat(framed ? 'border border-misc-divider ' : '', "p-medium font-mono text-body2 text-fg-primary ").concat(wrap ? 'whitespace-pre-wrap break-words' : '', " ").concat(focusRing)}>
        <code>{code}</code>
      </pre>
      {blocked && (<p id={blockedId} role="alert" className="col-span-2 text-error-text text-body2">
          Copying is blocked here. Select the text and copy it.
        </p>)}
      <span role="status" className="sr-only col-span-2">
        {copied ? copiedLabel : ''}
      </span>
    </figure>);
}
export { CodeBlock };
