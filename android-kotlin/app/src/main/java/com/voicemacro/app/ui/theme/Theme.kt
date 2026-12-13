package com.voicemacro.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val VmColorScheme = lightColorScheme(
    primary = VmColors.Brand600,
    onPrimary = VmColors.Surface,
    primaryContainer = VmColors.Brand50,
    onPrimaryContainer = VmColors.Brand800,
    secondary = VmColors.Accent500,
    onSecondary = VmColors.Surface,
    background = VmColors.Canvas,
    onBackground = VmColors.Ink,
    surface = VmColors.Surface,
    onSurface = VmColors.Ink,
    surfaceVariant = VmColors.Track,
    onSurfaceVariant = VmColors.Muted,
    surfaceContainerLow = VmColors.Surface,
    surfaceContainerHigh = VmColors.Surface,
    outline = VmColors.Line,
    outlineVariant = VmColors.Line,
    error = VmColors.Accent700,
)

/** Light-only theme: the brand palette is designed for a light canvas. */
@Composable
fun VoiceMacroTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = VmColorScheme, typography = VmTypography, content = content)
}
