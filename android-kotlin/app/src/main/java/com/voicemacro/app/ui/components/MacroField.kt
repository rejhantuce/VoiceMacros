package com.voicemacro.app.ui.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.voicemacro.app.domain.toMacroValue
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/** Number field for one macro. Only accepts whole numbers. */
@Composable
fun MacroField(
    label: String,
    unit: String,
    value: Int,
    color: Color,
    onValueChange: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    OutlinedTextField(
        value = value.toString(),
        onValueChange = { onValueChange(toMacroValue(it)) },
        label = { Text("$label ($unit)", style = VmType.Caption) },
        leadingIcon = { Box(Modifier.size(10.dp).background(color, CircleShape)) },
        textStyle = VmType.Section.copy(color = VmColors.Ink),
        singleLine = true,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number, imeAction = ImeAction.Next),
        shape = RoundedCornerShape(14.dp),
        colors = OutlinedTextFieldDefaults.colors(
            focusedBorderColor = VmColors.Brand500,
            unfocusedBorderColor = VmColors.Line,
            focusedLabelColor = VmColors.Brand600,
            unfocusedLabelColor = VmColors.Muted,
            cursorColor = VmColors.Brand600,
        ),
        modifier = modifier,
    )
}
