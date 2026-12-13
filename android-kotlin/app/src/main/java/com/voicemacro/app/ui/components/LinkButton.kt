package com.voicemacro.app.ui.components

import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/** Low-emphasis text button ("Skip", "Not now", "Restore purchases"). */
@Composable
fun LinkButton(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    color: Color = VmColors.Muted,
) {
    TextButton(onClick = onClick, enabled = enabled, modifier = modifier) {
        Text(label, style = VmType.Label, color = color)
    }
}
