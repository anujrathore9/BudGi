package com.app.presentation.ui.theme

import androidx.compose.ui.graphics.Color

// ═══════════════════════════════════════════════════
// BUDGI DESIGN SYSTEM — Matched to Website Theme
// Website uses: --accent: #7C6AF5 (dark), #6366F1 (light)
// ═══════════════════════════════════════════════════

// ── Dark Theme Colors (Primary — Premium Monochrome) ────────

object DarkColors {
    val BgBase = Color(0xFF000000)           // True Black
    val BgSurface = Color(0xFF111111)       // Very Dark Grey
    val BgElevated = Color(0xFF1A1A1A)      // Dark Grey
    val BgOverlay = Color(0xFF222222)       // Lighter Grey

    val Accent = Color(0xFFFFFFFF)          // Pure White
    val AccentBright = Color(0xFFF5F5F5)    // Off-White
    val AccentDim = Color(0x1FFFFFFF)       // White (12% opacity)
    val AccentGlow = Color(0x66FFFFFF)      // White glow (40%)

    val Saffron = Color(0xFFFFFFFF)         // White instead of orange
    val SaffronDim = Color(0x1FFFFFFF)      // White-dim

    val Green = Color(0xFFFFFFFF)           // White (Monochrome styling)
    val GreenDim = Color(0x1FFFFFFF)        
    val Red = Color(0xFFFFFFFF)             
    val RedDim = Color(0x1FFFFFFF)          
    val Amber = Color(0xFFFFFFFF)           
    val AmberDim = Color(0x1FFFFFFF)        
    val Blue = Color(0xFFFFFFFF)            
    val BlueDim = Color(0x1FFFFFFF)         

    val TextPrimary = Color(0xFFFFFFFF)     // Pure White
    val TextSecondary = Color(0xFFAAAAAA)   // Grey
    val TextMuted = Color(0xFF666666)       // Dark Grey

    val Border = Color(0x1FFFFFFF)          // White border (12%)
    val BorderStrong = Color(0x33FFFFFF)    // White border (20%)
    val BorderAccent = Color(0x4DFFFFFF)    // White border (30%)

    val GlassBg = Color(0xB8111111)         // Glass Dark Grey
    val GlassBorder = Color(0x22FFFFFF)     // Glass Border
}

// ── Light Theme Colors (Monochrome White) ────────────────

object LightColors {
    val BgBase = Color(0xFFFFFFFF)          // Pure White
    val BgSurface = Color(0xFFF9F9F9)       // Off-White
    val BgElevated = Color(0xFFF0F0F0)      // Light Grey
    val BgOverlay = Color(0xFFE8E8E8)       // Grey

    val Accent = Color(0xFF000000)          // True Black
    val AccentBright = Color(0xFF111111)    // Near Black
    val AccentDim = Color(0x14000000)       // Black (8%)

    val Saffron = Color(0xFF000000)         // Black instead of orange
    val Green = Color(0xFF000000)           
    val Red = Color(0xFF000000)             
    val Amber = Color(0xFF000000)           
    val Blue = Color(0xFF000000)            

    val TextPrimary = Color(0xFF000000)     // Black
    val TextSecondary = Color(0xFF666666)   // Grey
    val TextMuted = Color(0xFFAAAAAA)       // Light Grey

    val Border = Color(0x14000000)          // Black border (8%)
    val BorderStrong = Color(0x26000000)    // Black border (15%)
    val GlassBg = Color(0xD1FFFFFF)         // Glass White
}

// ── Gradient Helpers ─────────────────────────────────────────────────

val AccentGradient = listOf(Color(0xFFFFFFFF), Color(0xFFE0E0E0), Color(0xFFCCCCCC))
val AccentGradientLight = listOf(Color(0xFF333333), Color(0xFF111111), Color(0xFF000000))
val SaffronGradient = listOf(Color(0xFFFFFFFF), Color(0xFFFFFFFF), Color(0xFFFFFFFF))
val GreenGradient = listOf(Color(0xFFFFFFFF), Color(0xFFFFFFFF), Color(0xFFFFFFFF))

// ── Legacy Tokens (Mapping old Uber-style to new BudGi system) ──────

val UberWhite = DarkColors.TextPrimary
val UberBlack = DarkColors.BgBase
val UberSecondaryText = DarkColors.TextSecondary
val UberDivider = DarkColors.Border
val UberCard = DarkColors.BgSurface
val SuccessGreen = DarkColors.Green
val ErrorRed = DarkColors.Red
val WarningAmber = DarkColors.Amber
val Neutral600 = DarkColors.TextMuted

// ── Category Colors ──────────────────────────────────────────────────

object CategoryColors {
    val Food = Color(0xFFE0E0E0)
    val Transport = Color(0xFFCCCCCC)
    val Shopping = Color(0xFFB3B3B3)
    val Entertainment = Color(0xFF999999)
    val Bills = Color(0xFF808080)
    val Health = Color(0xFF666666)
    val Education = Color(0xFF4D4D4D)
    val Others = Color(0xFF333333)
}
