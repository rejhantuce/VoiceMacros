package com.voicemacro.app.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import com.voicemacro.app.domain.caloriesFromMacros
import com.voicemacro.app.model.MacroKey
import com.voicemacro.app.model.MealDraft
import com.voicemacro.app.model.get
import com.voicemacro.app.model.with
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/**
 * Editable macro card shown after a voice log. Every number can be changed before saving, and the
 * calories saved are exactly what the user confirms here (never silently recomputed).
 */
@Composable
fun MacroConfirmCard(
    draft: MealDraft,
    saveAsStaple: Boolean,
    alreadySaved: Boolean,
    onChange: (MealDraft) -> Unit,
    onSaveAsStapleChange: (Boolean) -> Unit,
    onSave: () -> Unit,
    onDiscard: () -> Unit,
    modifier: Modifier = Modifier,
) {
    VmCard(modifier = modifier.fillMaxWidth()) {
        if (draft.isSample) {
            Pill("Sample meal: mock mode doesn't hear your voice")
            Spacer(Modifier.height(12.dp))
        }
        Text("We heard", style = VmType.Eyebrow, color = VmColors.Muted)
        Text("“${draft.transcript}”", style = VmType.Body, color = VmColors.Ink)
        Spacer(Modifier.height(16.dp))

        OutlinedTextField(
            value = draft.name,
            onValueChange = { onChange(draft.copy(name = it)) },
            label = { Text("Meal name", style = VmType.Caption) },
            textStyle = VmType.BodyStrong.copy(color = VmColors.Ink),
            singleLine = true,
            keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
            shape = RoundedCornerShape(14.dp),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = VmColors.Brand500,
                unfocusedBorderColor = VmColors.Line,
                focusedLabelColor = VmColors.Brand600,
                unfocusedLabelColor = VmColors.Muted,
                cursorColor = VmColors.Brand600,
            ),
            modifier = Modifier.fillMaxWidth(),
        )
        Spacer(Modifier.height(12.dp))

        MacroGrid(draft = draft, onChange = onChange)

        val implied = caloriesFromMacros(draft.macros)
        if (implied > 0 && kotlin.math.abs(implied - draft.macros.calories) > maxOf(50, implied / 10)) {
            Spacer(Modifier.height(8.dp))
            Text(
                "Heads up: these grams add up to about $implied kcal.",
                style = VmType.Caption,
                color = VmColors.Accent700,
            )
        }

        if (!alreadySaved) {
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(
                    checked = saveAsStaple,
                    onCheckedChange = onSaveAsStapleChange,
                    colors = CheckboxDefaults.colors(checkedColor = VmColors.Brand600),
                )
                Text("Also save as a staple for one-tap re-logging", style = VmType.Small, color = VmColors.Ink)
            }
        }

        Spacer(Modifier.height(16.dp))
        PrimaryButton(label = "Save to today", onClick = onSave, enabled = draft.name.isNotBlank())
        LinkButton(label = "Discard", onClick = onDiscard, modifier = Modifier.align(Alignment.CenterHorizontally))
    }
}

@Composable
private fun MacroGrid(draft: MealDraft, onChange: (MealDraft) -> Unit) {
    val rows = listOf(
        listOf(MacroKey.Calories to VmColors.Calories, MacroKey.Protein to VmColors.Protein),
        listOf(MacroKey.Carbs to VmColors.Carbs, MacroKey.Fat to VmColors.Fat),
    )
    rows.forEach { row ->
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
            row.forEach { (key, color) ->
                MacroField(
                    label = key.label,
                    unit = key.unit,
                    value = draft.macros.get(key),
                    color = color,
                    onValueChange = { onChange(draft.copy(macros = draft.macros.with(key, it))) },
                    modifier = Modifier.weight(1f),
                )
            }
        }
        Spacer(Modifier.height(8.dp))
    }
}
