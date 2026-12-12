"use strict";
// Color helpers for designTokens.js and the token generator.
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
function parseHex(hex) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex);
    if (!m)
        throw new Error("".concat(hex, " is not a hex color"));
    var h = m[1];
    if (h.length === 3)
        h = __spreadArray([], h, true).map(function (c) { return c + c; }).join('');
    return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16); });
}
function hexToChannels(hex) {
    return parseHex(hex).join(' ');
}
function luminance(hex) {
    var _a = parseHex(hex).map(function (v) {
        var c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow(((c + 0.055) / 1.055), 2.4);
    }), r = _a[0], g = _a[1], b = _a[2];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(a, b) {
    var _a = [luminance(a), luminance(b)].sort(function (x, y) { return y - x; }), hi = _a[0], lo = _a[1];
    return (hi + 0.05) / (lo + 0.05);
}
// OKLab conversions (Björn Ottosson's matrices), used to change a color's lightness and keep its hue.
var toLinear = function (v) { var c = v / 255; return c <= 0.04045 ? c / 12.92 : Math.pow(((c + 0.055) / 1.055), 2.4); };
var toGamma = function (c) { return (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, (1 / 2.4)) - 0.055); };
function toOklab(hex) {
    var _a = parseHex(hex).map(toLinear), r = _a[0], g = _a[1], b = _a[2];
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
    ];
}
// Linear sRGB channels for an OKLab color; outside 0..1 means outside sRGB.
function fromOklab(_a) {
    var L = _a[0], a = _a[1], b = _a[2];
    var l = Math.pow((L + 0.3963377774 * a + 0.2158037573 * b), 3);
    var m = Math.pow((L - 0.1055613458 * a - 0.0638541728 * b), 3);
    var s = Math.pow((L - 0.0894841775 * a - 1.2914855480 * b), 3);
    return [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
    ];
}
var lightness = function (hex) { return toOklab(hex)[0]; };
// The color with OKLab lightness `l` (0..1) and the same hue. Chroma is kept, and reduced
// only as far as needed to stay inside sRGB.
function withLightness(hex, l) {
    var _a = parseHex(hex), r = _a[0], g = _a[1], bl = _a[2];
    // A neutral gray has no hue; without this the conversion's rounding tints it by one step.
    var _b = r === g && g === bl ? [0, 0, 0] : toOklab(hex), a = _b[1], b = _b[2];
    var EPS = 1e-4;
    var inGamut = function (k) { return fromOklab([l, a * k, b * k]).every(function (c) { return c >= -EPS && c <= 1 + EPS; }); };
    var keep = 1;
    if (!inGamut(1)) {
        var lo = 0;
        var hi = 1;
        for (var i = 0; i < 24; i++) {
            var mid = (lo + hi) / 2;
            if (inGamut(mid))
                lo = mid;
            else
                hi = mid;
        }
        keep = lo;
    }
    var rgb = fromOklab([l, a * keep, b * keep]).map(function (c) { return Math.round(toGamma(Math.min(1, Math.max(0, c))) * 255); });
    return "#".concat(rgb.map(function (v) { return v.toString(16).toUpperCase().padStart(2, '0'); }).join(''));
}
// `tint`'s hue at the lightness where it contrasts with `on` as much as `gray` does with `grayOn`,
// on the same side of it (lighter or darker).
function tintLike(tint, on, gray, grayOn) {
    var wanted = contrastRatio(gray, grayOn);
    var near = lightness(on);
    var far = lightness(gray) > lightness(grayOn) ? 1 : 0;
    for (var i = 0; i < 24; i++) {
        var mid = (near + far) / 2;
        if (contrastRatio(withLightness(tint, mid), on) >= wanted)
            far = mid;
        else
            near = mid;
    }
    return withLightness(tint, far);
}
module.exports = { parseHex: parseHex, hexToChannels: hexToChannels, contrastRatio: contrastRatio, lightness: lightness, withLightness: withLightness, tintLike: tintLike };
