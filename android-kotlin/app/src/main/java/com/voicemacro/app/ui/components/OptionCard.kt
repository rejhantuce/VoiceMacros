package com.voicemacro.app.ui.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.RadioButton
import androidx.compose.material3.RadioButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import com.voicemacro.app.model.GoalType
import com.voicemacro.app.model.PaywallPlan
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/** Shared shell for a selectable card with a radio button. */
@Composable
private fun SelectableCard(
    selected: Boolean,
    onSelect: () -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    VmCard(
        corner = 20.dp,
        borderColor = if (selected) VmColors.Brand600 else VmColors.Line,
        borderWidth = if (selected) 2.dp else 1.dp,
        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 12.dp),
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .selectable(selected = selected, onClick = onSelect, role = Role.RadioButton),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            RadioButton(
                selected = selected,
                onClick = null,
                colors = RadioButtonDefaults.colors(selectedColor = VmColors.Brand600),
            )
            Spacer(Modifier.width(4.dp))
            content()
        }
    }
}

@Composable
fun GoalOptionCard(goal: GoalType, selected: Boolean, onSelect: () -> Unit, modifier: Modifier = Modifier) {
    SelectableCard(selected = selected, onSelect = onSelect, modifier = modifier) {
        Column {
            Text(goal.title, style = VmType.BodyStrong, color = VmColors.Ink)
            Text(goal.description, style = VmType.Small, color = VmColors.Muted)
        }
    }
}

@Composable
fun PlanOptionCard(plan: PaywallPlan, selected: Boolean, onSelect: () -> Unit, modifier: Modifier = Modifier) {
    SelectableCard(selected = selected, onSelect = onSelect, modifier = modifier) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth().padEnd()) {
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(plan.title, style = VmType.BodyStrong, color = VmColors.Ink)
                    if (plan.badge != null) {
                        Spacer(Modifier.width(8.dp))
                        Pill(plan.badge, background = VmColors.Brand600, contentColor = VmColors.Surface)
                    }
                }
                if (plan.monthlyEquivalentLabel != null) {
                    Text(plan.monthlyEquivalentLabel, style = VmType.Small, color = VmColors.Muted)
                }
            }
            Column(horizontalAlignment = Alignment.End) {
                Text(plan.priceLabel, style = VmType.Section, color = VmColors.Ink)
                Text(plan.periodLabel, style = VmType.Caption, color = VmColors.Muted)
            }
        }
    }
}

private fun Modifier.padEnd(): Modifier = this.then(Modifier.padding(end = 12.dp))
