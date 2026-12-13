package com.voicemacro.app.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.voicemacro.app.model.Macros
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/** Today's protein and calorie rings, plus carbs and fat chips. */
@Composable
fun DailyRingsCard(totals: Macros, targets: Macros, modifier: Modifier = Modifier) {
    VmCard(modifier = modifier.fillMaxWidth()) {
        Row(
            horizontalArrangement = Arrangement.SpaceEvenly,
            modifier = Modifier.fillMaxWidth(),
        ) {
            RingColumn(
                label = "Protein",
                value = totals.protein,
                target = targets.protein,
                unit = "g",
                color = VmColors.Protein,
            )
            RingColumn(
                label = "Calories",
                value = totals.calories,
                target = targets.calories,
                unit = "kcal",
                color = VmColors.Calories,
            )
        }
        Spacer(Modifier.height(16.dp))
        Row(
            horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally),
            modifier = Modifier.fillMaxWidth(),
        ) {
            MacroChip(label = "Carbs", value = "${totals.carbs}g", dotColor = VmColors.Carbs)
            MacroChip(label = "Fat", value = "${totals.fat}g", dotColor = VmColors.Fat)
        }
    }
}

@Composable
private fun RingColumn(label: String, value: Int, target: Int, unit: String, color: Color) {
    val left = target - value
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        MacroRing(value = value, target = target, unit = unit, color = color, label = label)
        Spacer(Modifier.height(12.dp))
        Text(label, style = VmType.BodyStrong, color = VmColors.Ink)
        Text(
            text = if (left >= 0) "$left $unit left" else "${-left} $unit over",
            style = VmType.Small,
            color = if (left >= 0) VmColors.Muted else VmColors.Accent700,
        )
    }
}
