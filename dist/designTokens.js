"use strict";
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
// design tokens definitions
var _a = require('./internal/color'), contrastRatio = _a.contrastRatio, tintLike = _a.tintLike;
var base = {
    colors: {
        // light
        light: {
            text: {
                primary: '#000000',
                secondary: '#686868', // 4.6:1 on background.default (#6D6D6D was 4.2)
                disabled: '#9E9E9E',
                contrast: '#ffffff',
            },
            accent: {
                main: '#EEAE03',
                dark: '#CE8602',
                light: '#FFDD43',
                contrast: '#000000',
            },
            primary: {
                main: '#454545',
                dark: '#333333',
                light: '#888888',
            },
            secondary: {
                main: '#B0B0B0',
                dark: '#888888',
                light: '#D1D1D1',
            },
            error: {
                main: '#D32F2F',
                dark: '#A82121', // 4.62:1 on alertBg (#B22323 was 4.27)
                light: '#F27777',
                alertBg: '#F2C4C4',
                contrast: '#FFFFFF',
            },
            warning: {
                main: '#EF6C00',
                dark: '#A84600', // 4.8:1 on background.default, 5.9:1 on white
                light: '#FFA732',
                alertBg: '#F5D5B0',
                contrast: '#FFFFFF',
            },
            info: {
                main: '#0087D4',
                dark: '#006BAB',
                light: '#2CC1FF',
                alertBg: '#B8D9F0',
                contrast: '#FFFFFF',
            },
            success: {
                main: '#328736',
                dark: '#2A6B2D',
                light: '#67C16B',
                alertBg: '#C4E2C5',
                contrast: '#FFFFFF',
            },
            background: {
                default: '#e8e8e8',
                accent100: '#f1f1f1',
                accent200: '#f7f7f7',
                accent300: '#FFFFFF',
            },
            action: {
                active: '#888888',
                hover: '#F3F3F3',
                selected: '#E3E3E3',
                disabledBackground: '#D1D1D1',
                disabled: '#B0B0B0',
            },
            actionBackground: {
                enabled: '#FFFFFF',
                hovered: '#FFFFFF',
                selected: '#FFFFFF',
                disabled: '#EEEEEE',
            },
            actionOutlinedBorder: {
                enabled: '#888888',
                hovered: '#CDCDCD',
                selected: '#E8E8E8',
                disabled: '#B0B0B0',
            },
            misc: {
                divider: '#D1D1D1',
                scrim: '#000000',
                tooltipBg: '#4F4F4F',
                tooltipText: '#EEEEEE',
            },
        },
        // dark
        dark: {
            text: {
                primary: '#eeeeee',
                secondary: '#B0B0B0',
                disabled: '#6D6D6D',
                contrast: '#000000',
            },
            accent: {
                main: '#FFCD29',
                dark: '#CE8602',
                light: '#FFDD43',
                contrast: '#000000',
            },
            primary: {
                main: '#D5D5D5',
                dark: '#DFDFDF',
                light: '#9A9A9A',
            },
            secondary: {
                main: '#4F4F4F',
                dark: '#454545',
                light: '#6D6D6D',
            },
            error: {
                main: '#E74C4C',
                dark: '#B22323',
                light: '#F27777',
                alertBg: '#5C1A1A',
                contrast: '#000000', // 5.5:1 on main (#FFFFFF was 3.79)
            },
            warning: {
                main: '#FF8C0A',
                dark: '#CC5302',
                light: '#FFA732',
                alertBg: '#5C2E0A',
                contrast: '#FFFFFF',
            },
            info: {
                main: '#00AFFF',
                dark: '#006BAB',
                light: '#2CC1FF',
                alertBg: '#0A3A5C',
                contrast: '#FFFFFF',
            },
            success: {
                main: '#42A547',
                dark: '#2A6B2D',
                light: '#67C16B',
                alertBg: '#1A4A1D',
                contrast: '#FFFFFF',
            },
            background: {
                default: '#262626',
                accent100: '#333333',
                accent200: '#454545',
                accent300: '#4F4F4F',
            },
            action: {
                active: '#171717',
                hover: '#3D3D3D',
                selected: '#4E4E4E',
                disabledBackground: '#3C3C3C',
                disabled: '#383838',
            },
            actionBackground: {
                enabled: '#FFFFFF',
                hovered: '#FFFFFF',
                selected: '#FFFFFF',
                disabled: '#383838',
            },
            actionOutlinedBorder: {
                enabled: '#7B7B7B',
                hovered: '#2F2F2F',
                selected: '#404040',
                disabled: '#383838',
            },
            misc: {
                divider: '#404040',
                scrim: '#000000',
                tooltipBg: '#FFFFFF',
                tooltipText: '#000000',
            },
        },
    },
    spacing: {
        small: '4px',
        medium: '8px',
        large: '16px',
        xlarge: '24px',
        xxlarge: '32px',
        huge: '48px',
        giant: '64px',
        // The space between the sections of a page, and under its last one.
        section: '128px',
        page: '160px',
    },
    // How wide a line of text runs, in characters, so a paragraph stays
    // readable at any window width. `statement` is the large line that opens a
    // section.
    measure: {
        narrow: '24ch',
        lede: '48ch',
        statement: '40rem',
        body: '60ch',
        wide: '75ch',
    },
    // The width of a page's column, and how tall a panel is at least.
    container: {
        page: '48rem',
        'page-wide': '64rem',
        form: '24rem',
    },
    stage: {
        short: '20rem',
        tall: '26rem',
    },
    typography: {
        family: 'Inter, sans-serif',
        monoFamily: "'Fira Code', ui-monospace, monospace",
        h1: {
            weight: '400',
            size: '96px',
            lineHeight: '115px',
            letterSpacing: '-1.5px',
        },
        h2: {
            weight: '400',
            size: '60px',
            lineHeight: '72px',
            letterSpacing: '-0.5px',
        },
        h3: {
            weight: '400',
            size: '48px',
            lineHeight: '58px',
            letterSpacing: '0px',
        },
        h4: {
            weight: '400',
            size: '34px',
            lineHeight: '41px',
            letterSpacing: '0.3px',
        },
        h5: {
            weight: '400',
            size: '24px',
            lineHeight: '29px',
            letterSpacing: '0px',
        },
        h6: {
            weight: '400',
            size: '20px',
            lineHeight: '30px',
            letterSpacing: '0.2px',
        },
        subtitle1: {
            weight: '400',
            size: '16px',
            lineHeight: '24px',
            letterSpacing: '0.2px',
        },
        subtitle2: {
            weight: '400',
            size: '14px',
            lineHeight: '21px',
            letterSpacing: '0.1px',
        },
        body1: {
            weight: '400',
            size: '16px',
            lineHeight: '24px',
            letterSpacing: '0.2px',
        },
        body2: {
            weight: '400',
            size: '14px',
            lineHeight: '21px',
            letterSpacing: '0.2px',
        },
        caption: {
            weight: '400',
            size: '12px',
            lineHeight: '18px',
            letterSpacing: '0.5px',
        },
        // Code, identifiers and type names; pair with font-mono. Light weight
        // because Fira Code's regular is dark next to Inter; 0 tracking because
        // letter-spacing disables its ligatures.
        code: {
            weight: '300',
            size: '14px',
            lineHeight: '21px',
            letterSpacing: '0px',
        },
        alignments: {
            left: 'left',
            center: 'center',
            right: 'right',
            justify: 'justify',
        },
    },
    radius: {
        inline: '2px',
        control: '8px',
        container: '12px',
        full: '9999px',
    },
    shadow: {
        overlay: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    },
    zIndex: {
        overlay: '50',
        tooltip: '1000',
    },
    motion: {
        duration: {
            fast: '150ms',
            slide: '200ms',
            pop: '220ms',
            section: '600ms',
        },
        easing: {
            out: 'cubic-bezier(0, 0, 0.2, 1)',
            emphasized: 'cubic-bezier(0.16, 1, 0.3, 1)',
            spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
            section: 'cubic-bezier(0.625, 0.05, 0, 1)',
        },
        // Mass 1. internal/spring.ts has the same numbers for motion that starts from a drag.
        spring: {
            press: { stiffness: 420, damping: 17 },
            switch: { stiffness: 520, damping: 30 },
            settle: { stiffness: 380, damping: 27 },
            sheet: { stiffness: 260, damping: 26 },
            slide: { stiffness: 420, damping: 39 },
            zoom: { stiffness: 900, damping: 57 },
            open: { stiffness: 2200, damping: 84 },
        },
    },
};
// Adds the semantic keys that are derived from a set's own groups, so the
// rule lives once and applies to every set (default and themes, light and dark).
/**
 * @template {typeof base.colors.light} S
 * @param {S} set
 * @param {'light' | 'dark'} mode
 */
function withSemanticKeys(set, mode) {
    var isLight = mode === 'light';
    /** @param {typeof set.error} g @param {boolean} isError */
    var status = function (g, isError) { return (__assign(__assign({}, g), { fill: isLight ? g.dark : g.main, onFill: isLight ? '#FFFFFF' : '#000000', text: isLight ? g.dark : isError ? g.light : g.main, textHover: isLight ? g.dark : g.light, tint: isLight ? g.light : g.dark })); };
    return __assign(__assign({}, set), { primary: __assign(__assign({}, set.primary), { contrast: isLight ? '#ffffff' : '#000000' }), 
        // Secondary buttons use text.primary as their label; a theme whose secondary.main is mid-tone sets its own.
        secondary: __assign(__assign({}, set.secondary), { contrast: set.text.primary }), background: __assign(__assign({}, set.background), { elevated: isLight ? set.background.default : set.background.accent100, overlay: isLight ? set.background.accent300 : set.background.accent100, 
            // The surface a panel of content sits on, and a sheet of paper that stays
            // light in dark mode, for scans, drawings and specimens drawn in black.
            panel: set.background.accent100, 
            // Opaque rows of a grouped list: they sit on `default` and stay readable in dark,
            // where accent200 would leave secondary and error text under 4.5:1.
            row: isLight ? set.background.accent200 : set.background.accent100, paper: '#FFFFFF' }), error: status(set.error, true), warning: status(set.warning, false), info: status(set.info, false), success: status(set.success, false) });
}
// Forest: the default set with these values replaced (group by group).
/**
 * @template T
 * @param {T} set
 * @param {{ [K in keyof T]?: Partial<T[K]> }} changes
 * @returns {T}
 */
function override(set, changes) {
    var out = __assign({}, set);
    for (var _i = 0, /** @type {(keyof T)[]} */ _a = (Object.keys(changes)); _i < _a.length; _i++) {
        var group = _a[_i];
        out[group] = __assign(__assign({}, set[group]), changes[group]);
    }
    return out;
}
var baseColors = base.colors;
// The grays a brand theme tints. Not picked by hand: each takes the hue of the theme's page at the
// contrast with the page that the gray has in default.
var TINTED = {
    primary: ['main', 'light'],
    misc: ['divider'],
    action: ['hover', 'selected'],
    actionOutlinedBorder: ['enabled', 'hovered', 'selected', 'disabled'],
};
/**
 * @param {'light' | 'dark'} mode
 * @param {{ [K in keyof typeof base.colors.light]?: Partial<(typeof base.colors.light)[K]> }} changes
 * @returns {typeof base.colors.light}
 */
function brandSet(mode, changes) {
    var gray = baseColors[mode];
    var set = override(gray, changes);
    var page = set.background.default;
    var grayPage = gray.background.default;
    // Lines, borders and hover fills are faint, so they also never drop below what the plain gray gives on this page.
    /** @param {string} hex @param {boolean} faint */
    var tint = function (hex, faint) {
        return tintLike(page, page, hex, faint && contrastRatio(hex, page) > contrastRatio(hex, grayPage) ? page : grayPage);
    };
    /** @type {any} */
    var tinted = {};
    var _loop_1 = function (group, keys) {
        tinted[group] = Object.fromEntries(keys.map(function (key) { return [key, tint(/** @type {any} */ (gray)[group][key], group !== 'primary')]; }));
    };
    for (var _i = 0, _a = Object.entries(TINTED); _i < _a.length; _i++) {
        var _b = _a[_i], group = _b[0], keys = _b[1];
        _loop_1(group, keys);
    }
    // A selected item takes the hue of the theme's text.
    tinted.primary.dark = tintLike(set.text.primary, page, gray.primary.dark, grayPage);
    return override(set, tinted);
}
var forestLight = brandSet('light', {
    text: { primary: '#1C2213', secondary: '#515E3C', disabled: '#8A9670' },
    accent: { main: '#3A5018', dark: '#2F4213', light: '#4F6B28', contrast: '#E7ECDA' },
    secondary: { main: '#5D6849', dark: '#3B4628', light: '#6E7A5A' },
    background: { default: '#D9E5C7', accent100: '#E2ECD4', accent200: '#EBF1E0', accent300: '#F4F7EC' },
});
var forestDark = brandSet('dark', {
    text: { primary: '#D9E5C7', secondary: '#9DAA85', disabled: '#6D7956' },
    accent: { main: '#B9D283', dark: '#A3BE6B', light: '#CFE3A3', contrast: '#1C2213' },
    secondary: { main: '#5D6849', dark: '#3B4628', light: '#6E7A5A' },
    background: { default: '#1C2213', accent100: '#27301B', accent200: '#364228', accent300: '#424F34' },
});
// Clay, Indigo and Wine follow default's shape (tinted secondary per mode, so secondary buttons keep the
// text.primary label) with the brand hue in text, accent, secondary and background.
var clayLight = brandSet('light', {
    text: { primary: '#2B1F12', secondary: '#6B5640', disabled: '#A8957C' },
    accent: { main: '#C8873A', dark: '#B97A30', light: '#DDA661', contrast: '#1C130A' },
    secondary: { main: '#CDB49A', dark: '#B89A7C', light: '#E2D1BE' },
    background: { default: '#EDE0CC', accent100: '#F2E8D9', accent200: '#F7F0E6', accent300: '#FCF8F2' },
});
var clayDark = brandSet('dark', {
    text: { primary: '#F2E2CE', secondary: '#C2AD93', disabled: '#7A6A57' },
    accent: { main: '#F2D57E', dark: '#D9B26A', light: '#F7E4A8', contrast: '#2B1F12' },
    secondary: { main: '#5C4630', dark: '#4D3A27', light: '#75593D' },
    background: { default: '#2A2119', accent100: '#362A1F', accent200: '#45362A', accent300: '#514034' },
});
var indigoLight = brandSet('light', {
    text: { primary: '#111A2E', secondary: '#4A5670', disabled: '#8F99AD' },
    accent: { main: '#204F8C', dark: '#162D59', light: '#548DBF', contrast: '#FFFFFF' },
    secondary: { main: '#B4C6DC', dark: '#8EA6C4', light: '#CFDCEA' },
    background: { default: '#DDE6F0', accent100: '#E6EDF5', accent200: '#EEF3F9', accent300: '#F7F9FC' },
});
var indigoDark = brandSet('dark', {
    text: { primary: '#E3ECF5', secondary: '#A3B2C8', disabled: '#637089' },
    accent: { main: '#C2E0F2', dark: '#9FC6E3', light: '#DCEEF8', contrast: '#162D59' },
    secondary: { main: '#344566', dark: '#2B3A57', light: '#44587F' },
    background: { default: '#141C2E', accent100: '#1C263B', accent200: '#29354D', accent300: '#33405A' },
});
var wineLight = brandSet('light', {
    text: { primary: '#2A1622', secondary: '#6A4A5C', disabled: '#A68B99' },
    accent: { main: '#834463', dark: '#6B3550', light: '#A0657F', contrast: '#F2EDE4' },
    secondary: { main: '#D5BCC8', dark: '#BF93A8', light: '#E6D4DC' },
    background: { default: '#EEE4E4', accent100: '#F3EBEA', accent200: '#F7F2F0', accent300: '#FCF9F7' },
});
var wineDark = brandSet('dark', {
    text: { primary: '#F2EDE4', secondary: '#C2AAB6', disabled: '#7D6672' },
    accent: { main: '#E2B4CC', dark: '#BF93A8', light: '#F0D2E1', contrast: '#2C1A26' },
    secondary: { main: '#4E3346', dark: '#43293C', light: '#634257' },
    background: { default: '#2A1F28', accent100: '#352833', accent200: '#453541', accent300: '#51404D' },
});
/** @param {typeof base.colors.light} light @param {typeof base.colors.light} dark */
var themeSets = function (light, dark) { return withTooltips(withSemanticKeys(light, 'light'), withSemanticKeys(dark, 'dark')); };
// The derived light info.text (#006BAB) is 4.33:1 on forest's background (4.37 on clay's); #0068A3 is the lightest step that reaches 4.5.
/**
 * @template {typeof base.colors.light} S
 * @param {S} set
 * @returns {S}
 */
var withForestInfoText = function (set) { return (__assign(__assign({}, set), { info: __assign(__assign({}, set.info), { text: '#0068A3', textHover: '#0068A3' }) })); };
// Forest's secondary.main (#5D6849) takes a white label (5.93:1) in both modes: text.primary gives 2.75:1 on it
// in light. The ramp was one step lighter until 2.12.0 (main #6E7A5A, 4.57:1).
/**
 * @template {typeof base.colors.light} S
 * @param {S} set
 * @param {string} contrast
 * @returns {S}
 */
var withSecondaryContrast = function (set, contrast) { return (__assign(__assign({}, set), { secondary: __assign(__assign({}, set.secondary), { contrast: contrast }) })); };
// Tooltips are inverted surfaces: each mode takes the other mode's accent300 and text.primary of the same theme.
/**
 * @template {typeof base.colors.light} S
 * @param {S} light
 * @param {S} dark
 * @returns {{ light: S, dark: S }}
 */
var withTooltips = function (light, dark) { return ({
    light: __assign(__assign({}, light), { misc: __assign(__assign({}, light.misc), { tooltipBg: dark.background.accent300, tooltipText: dark.text.primary }) }),
    dark: __assign(__assign({}, dark), { misc: __assign(__assign({}, dark.misc), { tooltipBg: light.background.accent300, tooltipText: light.text.primary }) }),
}); };
var defaultSets = withTooltips(withSemanticKeys(baseColors.light, 'light'), withSemanticKeys(baseColors.dark, 'dark'));
var forestSets = withTooltips(withSecondaryContrast(withForestInfoText(withSemanticKeys(forestLight, 'light')), '#FFFFFF'), withSecondaryContrast(withSemanticKeys(forestDark, 'dark'), '#FFFFFF'));
module.exports = __assign(__assign({}, base), { colors: defaultSets, themes: {
        forest: forestSets,
        clay: withTooltips(withForestInfoText(withSemanticKeys(clayLight, 'light')), withSemanticKeys(clayDark, 'dark')),
        indigo: themeSets(indigoLight, indigoDark),
        wine: themeSets(wineLight, wineDark),
    } });
