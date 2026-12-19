// Generated from designTokens.js by scripts/build-tokens.js. Do not edit.
package app.oneslash.design

import androidx.compose.animation.core.SpringSpec
import androidx.compose.animation.core.spring
import androidx.compose.ui.unit.dp

/** The oneSlash spacing scale, for our own content. Material components keep their own metrics. */
object OdsSpacing {
    val small = 4.dp
    val medium = 8.dp
    val large = 16.dp
    val xlarge = 24.dp
    val xxlarge = 32.dp
    val huge = 48.dp
    val giant = 64.dp
    val section = 128.dp
    val page = 160.dp
}

/** The oneSlash corner radii, for our own content. */
object OdsRadius {
    val inline = 2.dp
    val control = 8.dp
    val container = 12.dp
    val full = 9999.dp
}

/** The oneSlash durations, in milliseconds. */
object OdsDuration {
    const val fast = 150
    const val slide = 200
    const val pop = 220
    const val section = 600
}

/** The oneSlash springs, for our own content. Material components keep their own motion. */
object OdsSpring {
    fun <T> press(): SpringSpec<T> = spring(dampingRatio = 0.4148f, stiffness = 420f)
    fun <T> switch(): SpringSpec<T> = spring(dampingRatio = 0.6578f, stiffness = 520f)
    fun <T> settle(): SpringSpec<T> = spring(dampingRatio = 0.6925f, stiffness = 380f)
    fun <T> sheet(): SpringSpec<T> = spring(dampingRatio = 0.8062f, stiffness = 260f)
    fun <T> slide(): SpringSpec<T> = spring(dampingRatio = 0.9515f, stiffness = 420f)
    fun <T> zoom(): SpringSpec<T> = spring(dampingRatio = 0.95f, stiffness = 900f)
    fun <T> open(): SpringSpec<T> = spring(dampingRatio = 0.8954f, stiffness = 2200f)
}
