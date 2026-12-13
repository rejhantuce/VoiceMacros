package com.voicemacro.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// Small hand-drawn glyphs, so the app needs no icon library.

@Composable
fun MicGlyph(color: Color, modifier: Modifier = Modifier, size: Dp = 32.dp) {
    Canvas(modifier = modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height
        val stroke = w * 0.09f
        val capsuleWidth = w * 0.36f
        val capsuleHeight = h * 0.56f
        drawRoundRect(
            color = color,
            topLeft = Offset((w - capsuleWidth) / 2, 0f),
            size = Size(capsuleWidth, capsuleHeight),
            cornerRadius = CornerRadius(capsuleWidth / 2, capsuleWidth / 2),
        )
        val cupWidth = w * 0.62f
        drawArc(
            color = color,
            startAngle = 0f,
            sweepAngle = 180f,
            useCenter = false,
            topLeft = Offset((w - cupWidth) / 2, h * 0.30f),
            size = Size(cupWidth, h * 0.44f),
            style = Stroke(width = stroke, cap = StrokeCap.Round),
        )
        drawLine(color, Offset(w / 2, h * 0.74f), Offset(w / 2, h * 0.92f), stroke, StrokeCap.Round)
        drawLine(color, Offset(w * 0.34f, h * 0.94f), Offset(w * 0.66f, h * 0.94f), stroke, StrokeCap.Round)
    }
}

@Composable
fun MenuGlyph(color: Color, modifier: Modifier = Modifier, size: Dp = 22.dp) {
    Canvas(modifier = modifier.size(size)) {
        val stroke = this.size.height * 0.1f
        listOf(0.22f, 0.5f, 0.78f).forEach { y ->
            drawLine(
                color,
                Offset(this.size.width * 0.1f, this.size.height * y),
                Offset(this.size.width * 0.9f, this.size.height * y),
                stroke,
                StrokeCap.Round,
            )
        }
    }
}

@Composable
fun BackGlyph(color: Color, modifier: Modifier = Modifier, size: Dp = 22.dp) {
    Canvas(modifier = modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height
        val stroke = h * 0.1f
        drawLine(color, Offset(w * 0.85f, h / 2), Offset(w * 0.15f, h / 2), stroke, StrokeCap.Round)
        drawLine(color, Offset(w * 0.15f, h / 2), Offset(w * 0.45f, h * 0.2f), stroke, StrokeCap.Round)
        drawLine(color, Offset(w * 0.15f, h / 2), Offset(w * 0.45f, h * 0.8f), stroke, StrokeCap.Round)
    }
}
