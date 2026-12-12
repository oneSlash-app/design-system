import SwiftUI
import Testing
@testable import OneSlashDesign

@Test func textRolesCoverEveryTokenStyle() {
    // The names in designTokens.js typography, minus family, monoFamily, alignments.
    #expect(Set(ODSTextRole.allCases.map { "\($0)" }) ==
            ["h1", "h2", "h3", "h4", "h5", "h6", "subtitle1", "subtitle2", "body1", "body2", "caption", "code"])
}

/// Renders a solid rectangle filled with `.primary`/`.secondary` hierarchical style
/// under `.odsTheme(theme)` and returns the center pixel as 0xRRGGBB.
@MainActor
private func renderedHex(_ style: some ShapeStyle, theme: ODSTheme, scheme: ColorScheme) -> UInt32? {
    centerHex(of: Rectangle()
        .foregroundStyle(style)
        .frame(width: 8, height: 8)
        .odsTheme(theme)
        .environment(\.colorScheme, scheme))
}

/// Renders `view` at scale 1 and returns its center pixel as 0xRRGGBB.
@MainActor
private func centerHex(of view: some View) -> UInt32? {
    let renderer = ImageRenderer(content: view)
    renderer.scale = 1
    guard let cg = renderer.cgImage,
          let space = CGColorSpace(name: CGColorSpace.sRGB) else { return nil }
    // Redraw into a known 8-bit sRGB RGBA bitmap, so the readback does not depend on
    // the renderer's pixel format or color space. Text colors are opaque.
    var pixels = [UInt8](repeating: 0, count: cg.width * cg.height * 4)
    let drawn: Bool = pixels.withUnsafeMutableBytes { buffer in
        guard let context = CGContext(
            data: buffer.baseAddress, width: cg.width, height: cg.height,
            bitsPerComponent: 8, bytesPerRow: cg.width * 4, space: space,
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return false }
        context.draw(cg, in: CGRect(x: 0, y: 0, width: cg.width, height: cg.height))
        return true
    }
    guard drawn else { return nil }
    let offset: Int = ((cg.height / 2) * cg.width + cg.width / 2) * 4
    return UInt32(pixels[offset]) << 16 | UInt32(pixels[offset + 1]) << 8 | UInt32(pixels[offset + 2])
}

@Test @MainActor func hierarchicalStylesResolveToTextTokens() {
    // Public API cannot resolve a HierarchicalShapeStyle to a color value, so render it.
    #expect(renderedHex(.secondary, theme: .forest, scheme: .light) == 0x515E3C)
    #expect(renderedHex(.primary, theme: .forest, scheme: .light) != renderedHex(.secondary, theme: .forest, scheme: .light))
}

@Test @MainActor func themeTextLevelsRenderInLightAndDark() {
    #expect(renderedHex(.primary, theme: .forest, scheme: .light) == 0x1C2213)
    #expect(renderedHex(.secondary, theme: .forest, scheme: .dark) == 0x9DAA85)
    #if !os(macOS)
    // On the Mac the third level is a button fill, not a text color.
    #expect(renderedHex(.tertiary, theme: .forest, scheme: .light) == 0x8A9670)
    #endif
}

#if os(macOS)
/// WCAG contrast of two 0xRRGGBB colors.
private func contrast(_ a: UInt32, _ b: UInt32) -> Double {
    func luminance(_ hex: UInt32) -> Double {
        func linear(_ shift: UInt32) -> Double {
            let c = Double((hex >> shift) & 0xFF) / 255
            return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4)
        }
        return 0.2126 * linear(16) + 0.7152 * linear(8) + 0.0722 * linear(0)
    }
    let (x, y) = (luminance(a), luminance(b))
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)
}

@Test(arguments: [ODSTheme.default, .forest, .clay, .indigo, .wine], [ColorScheme.light, .dark])
@MainActor func macBorderedButtonLabelIsReadable(theme: ODSTheme, scheme: ColorScheme) throws {
    // macOS fills a bordered button with the third foreground level, which is translucent, so the
    // fill depends on the surface behind it. The label is clear: the center pixel is the fill.
    let background = theme.background
    let label = try #require(renderedHex(.primary, theme: theme, scheme: scheme))
    for (name, surface) in [("default", background.default), ("accent100", background.accent100)] {
        let fill = try #require(centerHex(of: Button {} label: { Color.clear.frame(width: 40, height: 20) }
            .buttonStyle(.bordered)
            .padding(8)
            .background(surface)
            .odsTheme(theme)
            .environment(\.colorScheme, scheme)))
        let page = try #require(renderedHex(surface, theme: theme, scheme: scheme))
        #expect(fill != page, "The button drew no fill")
        #expect(contrast(label, fill) >= 4.5, "\(theme.name) \(scheme) on \(name): \(contrast(label, fill))")
    }
}
#endif

@Test @MainActor func themeSetsNoTint() {
    // The accent comes from the app's AccentColor asset, not from the modifier. The system
    // accent in a test host is not ours to know, so assert only that it is not the theme's.
    let tint = renderedHex(.tint, theme: .indigo, scheme: .light)
    #expect(tint != nil)
    #expect(tint != 0x204F8C)
}

@Test @MainActor func themePrimaryLevelIsFixedColor() {
    // Applied in one scheme and drawn inside the opposite one, the root primary level keeps the
    // value resolved where the modifier sits: system toolbars and menus draw it that way.
    func primary(modifierIn scheme: ColorScheme, drawnIn drawn: ColorScheme) -> UInt32? {
        centerHex(of: Rectangle()
            .foregroundStyle(.primary)
            .frame(width: 8, height: 8)
            .environment(\.colorScheme, drawn)
            .odsTheme(.forest)
            .environment(\.colorScheme, scheme))
    }
    #expect(primary(modifierIn: .dark, drawnIn: .light) == 0xD9E5C7)
    #expect(primary(modifierIn: .light, drawnIn: .dark) == 0x1C2213)
}

@Test @MainActor func toolbarMenuLabelRendersFixedPrimaryText() {
    // A shape fills with the foreground style, as a toolbar menu's label glyph does.
    func label(modifierIn scheme: ColorScheme, drawnIn drawn: ColorScheme) -> UInt32? {
        centerHex(of: Rectangle()
            .frame(width: 8, height: 8)
            .environment(\.colorScheme, drawn)
            .odsToolbarMenuLabel()
            .odsTheme(.forest)
            .environment(\.colorScheme, scheme))
    }
    #expect(label(modifierIn: .light, drawnIn: .light) == 0x1C2213)
    #expect(label(modifierIn: .dark, drawnIn: .dark) == 0xD9E5C7)
    // Fixed: drawn in the opposite scheme, the color keeps the value resolved where the modifier sits.
    #expect(label(modifierIn: .dark, drawnIn: .light) == 0xD9E5C7)
    #expect(label(modifierIn: .light, drawnIn: .dark) == 0x1C2213)
}
