// Generated from designTokens.js by scripts/build-tokens.js. Do not edit.
import SwiftUI

public enum ODSSpacing {
  public static let small: CGFloat = 4
  public static let medium: CGFloat = 8
  public static let large: CGFloat = 16
  public static let xlarge: CGFloat = 24
  public static let xxlarge: CGFloat = 32
  public static let huge: CGFloat = 48
  public static let giant: CGFloat = 64
  public static let section: CGFloat = 128
  public static let page: CGFloat = 160
}

public enum ODSRadius {
  public static let inline: CGFloat = 2
  public static let control: CGFloat = 8
  public static let container: CGFloat = 12
  public static let full: CGFloat = 9999
}

public enum ODSDuration {
  public static let fast: Double = 0.15
  public static let slide: Double = 0.2
  public static let pop: Double = 0.22
  public static let section: Double = 0.6
}

/// The oneSlash springs, for our own content. System controls keep their own motion.
public enum ODSSpring {
  public static let press = Animation.spring(Spring(mass: 1, stiffness: 420, damping: 17))
  public static let `switch` = Animation.spring(Spring(mass: 1, stiffness: 520, damping: 30))
  public static let settle = Animation.spring(Spring(mass: 1, stiffness: 380, damping: 27))
  public static let sheet = Animation.spring(Spring(mass: 1, stiffness: 260, damping: 26))
  public static let slide = Animation.spring(Spring(mass: 1, stiffness: 420, damping: 39))
  public static let zoom = Animation.spring(Spring(mass: 1, stiffness: 900, damping: 57))
  public static let `open` = Animation.spring(Spring(mass: 1, stiffness: 2200, damping: 84))
}
