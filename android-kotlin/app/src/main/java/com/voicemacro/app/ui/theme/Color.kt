package com.voicemacro.app.ui.theme

import androidx.compose.ui.graphics.Color

/**
 * VoiceMacro design tokens: fresh greens for the brand plus ONE contrast accent (warm coral) used
 * sparingly for calories, live recording and highlights. Use these, never raw hex in screens.
 */
object VmColors {
    val Brand50 = Color(0xFFEEF8F1)
    val Brand100 = Color(0xFFD5EEDD)
    val Brand200 = Color(0xFFACDCBD)
    val Brand300 = Color(0xFF7CC596)
    val Brand400 = Color(0xFF4BAA70)
    val Brand500 = Color(0xFF2A9157)
    val Brand600 = Color(0xFF1F7746)
    val Brand700 = Color(0xFF1A5F39)
    val Brand800 = Color(0xFF164B2F)
    val Brand900 = Color(0xFF103722)

    val Accent50 = Color(0xFFFFF1EC)
    val Accent100 = Color(0xFFFFDCCF)
    val Accent200 = Color(0xFFFFB9A0)
    val Accent500 = Color(0xFFFF6B3D)
    val Accent600 = Color(0xFFE5552A)
    val Accent700 = Color(0xFFB8411F)

    val Ink = Color(0xFF10291B)
    val Muted = Color(0xFF5E7266)
    val Line = Color(0xFFDDE8E0)
    val Track = Color(0xFFE4EDE6)
    val Canvas = Color(0xFFF3F7F2)
    val Surface = Color(0xFFFFFFFF)

    val Protein = Brand500
    val Calories = Accent500
    val Carbs = Color(0xFFA3C94A)
    val Fat = Color(0xFFD9B44A)
}
