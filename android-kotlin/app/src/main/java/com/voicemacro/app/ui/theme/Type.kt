package com.voicemacro.app.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.voicemacro.app.R

/** Plus Jakarta Sans, bundled in res/font (SIL Open Font License). */
val PlusJakartaSans = FontFamily(
    Font(R.font.plus_jakarta_sans_regular, FontWeight.Normal),
    Font(R.font.plus_jakarta_sans_medium, FontWeight.Medium),
    Font(R.font.plus_jakarta_sans_semibold, FontWeight.SemiBold),
    Font(R.font.plus_jakarta_sans_bold, FontWeight.Bold),
    Font(R.font.plus_jakarta_sans_extrabold, FontWeight.ExtraBold),
)

private fun style(size: Int, weight: FontWeight, lineHeight: Int = (size * 1.35).toInt()) = TextStyle(
    fontFamily = PlusJakartaSans,
    fontWeight = weight,
    fontSize = size.sp,
    lineHeight = lineHeight.sp,
)

/** Named text styles used across the app. */
object VmType {
    val Display = style(32, FontWeight.ExtraBold, 38)
    val Title = style(28, FontWeight.Bold, 34)
    val Heading = style(22, FontWeight.Bold, 28)
    val Section = style(18, FontWeight.Bold)
    val BodyStrong = style(16, FontWeight.SemiBold)
    val Body = style(16, FontWeight.Normal, 24)
    val Label = style(14, FontWeight.Medium)
    val Small = style(14, FontWeight.Normal)
    val Caption = style(12, FontWeight.Medium)
    val Eyebrow = style(13, FontWeight.SemiBold).copy(letterSpacing = 0.8.sp)
    val RingValue = style(30, FontWeight.ExtraBold, 34)
    val Button = style(16, FontWeight.SemiBold)
}

val VmTypography = Typography(
    displaySmall = VmType.Display,
    headlineMedium = VmType.Title,
    headlineSmall = VmType.Heading,
    titleLarge = VmType.Section,
    titleMedium = VmType.BodyStrong,
    bodyLarge = VmType.Body,
    bodyMedium = VmType.Small,
    labelLarge = VmType.Button,
    labelMedium = VmType.Label,
    labelSmall = VmType.Caption,
)
