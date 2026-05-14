package com.app.presentation.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Shapes
import androidx.compose.ui.unit.dp

/**
 * BudGi Shapes — matched to website's border-radius system.
 * Website: --radius-sm: 6px, --radius-md: 12px, --radius-lg: 18px,
 *          --radius-xl: 26px, --radius-2xl: 36px, --radius-full: 9999px
 */
val BudgiShapes = Shapes(
    extraSmall = RoundedCornerShape(6.dp),    // --radius-sm
    small = RoundedCornerShape(12.dp),        // --radius-md
    medium = RoundedCornerShape(18.dp),       // --radius-lg
    large = RoundedCornerShape(26.dp),        // --radius-xl
    extraLarge = RoundedCornerShape(36.dp),   // --radius-2xl
)

// Additional shape constants for specific use cases
object BudgiRadius {
    val Small = 6.dp       // --radius-sm: inputs, chips
    val Medium = 12.dp     // --radius-md: cards, buttons
    val Large = 18.dp      // --radius-lg: modals, sheets
    val ExtraLarge = 26.dp // --radius-xl: hero cards, glass cards
    val Full = 9999.dp     // --radius-full: pills, FABs
}
