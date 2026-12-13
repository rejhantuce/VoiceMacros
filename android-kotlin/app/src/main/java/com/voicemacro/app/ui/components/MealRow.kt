package com.voicemacro.app.ui.components

import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.voicemacro.app.domain.formatTime
import com.voicemacro.app.model.MealEntry
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/** One logged meal: name, time and carbs/fat on the left, protein and calories on the right. */
@Composable
fun MealRow(meal: MealEntry, onLongPress: () -> Unit, modifier: Modifier = Modifier) {
    val currentOnLongPress by rememberUpdatedState(onLongPress)
    VmCard(
        corner = 20.dp,
        contentPadding = PaddingValues(horizontal = 18.dp, vertical = 14.dp),
        modifier = modifier
            .fillMaxWidth()
            .pointerInput(meal.id) { detectTapGestures(onLongPress = { currentOnLongPress() }) },
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(
                    meal.name,
                    style = VmType.BodyStrong,
                    color = VmColors.Ink,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    "${formatTime(meal.loggedAt)} · C ${meal.macros.carbs}g · F ${meal.macros.fat}g",
                    style = VmType.Small,
                    color = VmColors.Muted,
                )
            }
            Spacer(Modifier.width(12.dp))
            Column(horizontalAlignment = Alignment.End) {
                Text("${meal.macros.protein}g", style = VmType.Section, color = VmColors.Brand600)
                Text("${meal.macros.calories} kcal", style = VmType.Small, color = VmColors.Muted)
            }
        }
    }
}
