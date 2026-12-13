package com.voicemacro.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/** Today / during your trial / after N days, so the trial terms are clear before paying. */
@Composable
fun TrialTimeline(trialDays: Int, modifier: Modifier = Modifier) {
    val steps = listOf(
        "Today" to "Full access to voice logging, rings and Saved Staples.",
        "During your trial" to "Cancel anytime in Google Play and you pay nothing.",
        "After $trialDays days" to "Your subscription starts and renews automatically.",
    )
    VmCard(modifier = modifier.fillMaxWidth()) {
        steps.forEachIndexed { index, (title, body) ->
            Row {
                Box(
                    Modifier
                        .padding(top = 6.dp)
                        .size(10.dp)
                        .background(if (index == 0) VmColors.Brand600 else VmColors.Brand200, CircleShape),
                )
                Spacer(Modifier.width(12.dp))
                Column {
                    Text(title, style = VmType.BodyStrong, color = VmColors.Ink)
                    Text(body, style = VmType.Small, color = VmColors.Muted)
                }
            }
            if (index < steps.lastIndex) Spacer(Modifier.height(14.dp))
        }
    }
}
