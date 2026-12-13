package com.voicemacro.app.ui.screens

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.voicemacro.app.model.MealDraft
import com.voicemacro.app.ui.components.MacroConfirmCard
import com.voicemacro.app.ui.components.ScreenHeader
import com.voicemacro.app.ui.components.VmCard
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

@Composable
fun ConfirmMealScreen(
    draft: MealDraft?,
    isSaved: (String) -> Boolean,
    onChange: (MealDraft) -> Unit,
    onSave: (saveAsStaple: Boolean) -> Unit,
    onDiscard: () -> Unit,
) {
    var saveAsStaple by rememberSaveable { mutableStateOf(false) }
    Column(Modifier.fillMaxSize()) {
        ScreenHeader(
            title = "Check your macros",
            subtitle = "Tap any number to fix it before saving.",
            onBack = onDiscard,
        )
        Column(
            Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp),
        ) {
            if (draft != null) {
                MacroConfirmCard(
                    draft = draft,
                    saveAsStaple = saveAsStaple,
                    alreadySaved = isSaved(draft.name),
                    onChange = onChange,
                    onSaveAsStapleChange = { saveAsStaple = it },
                    onSave = { onSave(saveAsStaple) },
                    onDiscard = onDiscard,
                )
            } else {
                VmCard {
                    Text(
                        "No meal to confirm. Go back and hold the mic to log one.",
                        style = VmType.Small,
                        color = VmColors.Muted,
                    )
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}
