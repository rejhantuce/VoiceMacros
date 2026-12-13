package com.voicemacro.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.voicemacro.app.domain.MAX_WEIGHT_KG
import com.voicemacro.app.domain.MIN_WEIGHT_KG
import com.voicemacro.app.domain.caloriesFromMacros
import com.voicemacro.app.domain.suggestTargets
import com.voicemacro.app.model.GoalSettings
import com.voicemacro.app.model.GoalType
import com.voicemacro.app.model.MacroKey
import com.voicemacro.app.model.get
import com.voicemacro.app.model.with
import com.voicemacro.app.ui.components.GoalOptionCard
import com.voicemacro.app.ui.components.LinkButton
import com.voicemacro.app.ui.components.MacroField
import com.voicemacro.app.ui.components.PrimaryButton
import com.voicemacro.app.ui.components.ScreenHeader
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/**
 * Goal, body weight and daily targets. Changing goal or weight fills in suggested targets on screen;
 * the user can edit every number, and nothing is saved until they tap Save.
 */
@Composable
fun GoalsScreen(current: GoalSettings, onSave: (GoalSettings) -> Unit, onBack: () -> Unit) {
    var goal by remember { mutableStateOf(current.goal) }
    var weightKg by remember { mutableIntStateOf(current.weightKg) }
    var targets by remember { mutableStateOf(current.targets) }

    fun applySuggestion(newGoal: GoalType, newWeight: Int) {
        if (newWeight in MIN_WEIGHT_KG..MAX_WEIGHT_KG) targets = suggestTargets(newGoal, newWeight)
    }

    val weightValid = weightKg in MIN_WEIGHT_KG..MAX_WEIGHT_KG

    Column(Modifier.fillMaxSize()) {
        ScreenHeader(title = "Goals & targets", subtitle = "Set what you’re aiming for each day.", onBack = onBack)
        Column(
            Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp),
        ) {
            Text("1. Your goal", style = VmType.Section, color = VmColors.Ink)
            Spacer(Modifier.height(8.dp))
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                GoalType.entries.forEach { option ->
                    GoalOptionCard(
                        goal = option,
                        selected = option == goal,
                        onSelect = {
                            goal = option
                            applySuggestion(option, weightKg)
                        },
                    )
                }
            }

            Spacer(Modifier.height(20.dp))
            Text("2. Your weight", style = VmType.Section, color = VmColors.Ink)
            Spacer(Modifier.height(8.dp))
            MacroField(
                label = "Body weight",
                unit = "kg",
                value = weightKg,
                color = VmColors.Brand600,
                onValueChange = {
                    weightKg = it
                    applySuggestion(goal, it)
                },
                modifier = Modifier.fillMaxWidth(),
            )
            if (!weightValid) {
                Text(
                    "Enter a weight between $MIN_WEIGHT_KG and $MAX_WEIGHT_KG kg.",
                    style = VmType.Caption,
                    color = VmColors.Accent700,
                )
            }

            Spacer(Modifier.height(20.dp))
            Text("3. Daily targets", style = VmType.Section, color = VmColors.Ink)
            Text(
                "Suggested from your goal and weight. Change any number you like.",
                style = VmType.Small,
                color = VmColors.Muted,
            )
            Spacer(Modifier.height(8.dp))
            listOf(
                listOf(MacroKey.Calories to VmColors.Calories, MacroKey.Protein to VmColors.Protein),
                listOf(MacroKey.Carbs to VmColors.Carbs, MacroKey.Fat to VmColors.Fat),
            ).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                    row.forEach { (key, color) ->
                        MacroField(
                            label = key.label,
                            unit = key.unit,
                            value = targets.get(key),
                            color = color,
                            onValueChange = { targets = targets.with(key, it) },
                            modifier = Modifier.weight(1f),
                        )
                    }
                }
                Spacer(Modifier.height(8.dp))
            }
            Text(
                "Your protein, carbs and fat add up to ${caloriesFromMacros(targets)} kcal.",
                style = VmType.Caption,
                color = VmColors.Muted,
            )
            LinkButton(
                label = "Reset to suggested targets",
                color = VmColors.Brand600,
                enabled = weightValid,
                onClick = { applySuggestion(goal, weightKg) },
            )
            Spacer(Modifier.height(16.dp))
        }
        Column(Modifier.padding(horizontal = 20.dp, vertical = 12.dp)) {
            PrimaryButton(
                label = "Save targets",
                enabled = weightValid && targets.calories > 0,
                onClick = { onSave(GoalSettings(goal = goal, weightKg = weightKg, targets = targets)) },
            )
        }
    }
}
