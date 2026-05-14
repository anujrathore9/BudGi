package com.app.presentation.ui.theme

import android.app.Activity
import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

/**
 * BudGi Material3 Theme — matched to website design system.
 * Dark theme is the primary/default (like the website).
 */

private val BudgiDarkScheme = darkColorScheme(
    primary = DarkColors.Accent,                // White
    onPrimary = Color.Black,
    primaryContainer = DarkColors.AccentDim,
    onPrimaryContainer = DarkColors.AccentBright,
    secondary = DarkColors.Saffron,             // White
    onSecondary = Color.Black,
    secondaryContainer = DarkColors.SaffronDim,
    onSecondaryContainer = DarkColors.Saffron,
    tertiary = DarkColors.Green,                // White
    onTertiary = Color.Black,
    tertiaryContainer = DarkColors.GreenDim,
    onTertiaryContainer = DarkColors.Green,
    error = DarkColors.Red,                     // White
    onError = Color.Black,
    errorContainer = DarkColors.RedDim,
    onErrorContainer = DarkColors.Red,
    background = DarkColors.BgBase,             // Black
    onBackground = DarkColors.TextPrimary,      // White
    surface = DarkColors.BgSurface,             // Dark Grey
    onSurface = DarkColors.TextPrimary,
    surfaceVariant = DarkColors.BgElevated,     
    onSurfaceVariant = DarkColors.TextSecondary,
    outline = DarkColors.Border,
    outlineVariant = DarkColors.BorderStrong,
    inverseSurface = DarkColors.TextPrimary,
    inverseOnSurface = DarkColors.BgBase,
    inversePrimary = DarkColors.AccentBright,
    surfaceTint = DarkColors.Accent,
)

private val BudgiLightScheme = lightColorScheme(
    primary = LightColors.Accent,               // Black
    onPrimary = Color.White,
    primaryContainer = LightColors.AccentDim,
    onPrimaryContainer = LightColors.AccentBright,
    secondary = LightColors.Saffron,
    onSecondary = Color.White,
    tertiary = LightColors.Green,
    onTertiary = Color.White,
    error = LightColors.Red,
    onError = Color.White,
    background = LightColors.BgBase,            // White
    onBackground = LightColors.TextPrimary,     // Black
    surface = LightColors.BgSurface,            // Off-White
    onSurface = LightColors.TextPrimary,
    surfaceVariant = LightColors.BgElevated,    
    onSurfaceVariant = LightColors.TextSecondary,
    outline = LightColors.Border,
    outlineVariant = LightColors.BorderStrong,
    inverseSurface = LightColors.TextPrimary,
    inverseOnSurface = LightColors.BgBase,
    inversePrimary = LightColors.Accent,
    surfaceTint = LightColors.Accent,
)

@Composable
fun AppTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) BudgiDarkScheme else BudgiLightScheme

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            window.statusBarColor = Color.Transparent.toArgb()
            window.navigationBarColor = Color.Transparent.toArgb()
            val insetsController = WindowCompat.getInsetsController(window, view)
            insetsController.isAppearanceLightStatusBars = !darkTheme
            insetsController.isAppearanceLightNavigationBars = !darkTheme
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = BudgiTypography,
        shapes = BudgiShapes,
        content = content
    )
}
