package com.voicemacro.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/** Small rounded label, e.g. "Mock data" or "Save 50%". */
@Composable
fun Pill(
    text: String,
    modifier: Modifier = Modifier,
    background: Color = VmColors.Accent50,
    contentColor: Color = VmColors.Accent700,
) {
    Box(
        modifier = modifier
            .background(background, RoundedCornerShape(50))
            .padding(horizontal = 12.dp, vertical = 4.dp),
    ) {
        Text(text, style = VmType.Caption, color = contentColor)
    }
}

/** "● Carbs 115g" chip under the rings. */
@Composable
fun MacroChip(label: String, value: String, dotColor: Color, modifier: Modifier = Modifier) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        modifier = modifier
            .background(VmColors.Canvas, RoundedCornerShape(50))
            .padding(horizontal = 14.dp, vertical = 8.dp),
    ) {
        Box(Modifier.size(8.dp).background(dotColor, CircleShape))
        Text("$label $value", style = VmType.Label, color = VmColors.Ink)
    }
}
