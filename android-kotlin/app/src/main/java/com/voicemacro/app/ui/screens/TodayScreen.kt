package com.voicemacro.app.ui.screens

import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.NavigationDrawerItemDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import com.voicemacro.app.domain.formatTodayHeading
import com.voicemacro.app.model.Macros
import com.voicemacro.app.model.MealEntry
import com.voicemacro.app.ui.VoiceUiState
import com.voicemacro.app.ui.components.DailyRingsCard
import com.voicemacro.app.ui.components.HoldToSpeakButton
import com.voicemacro.app.ui.components.MealRow
import com.voicemacro.app.ui.components.MenuGlyph
import com.voicemacro.app.ui.components.Pill
import com.voicemacro.app.ui.components.VmCard
import com.voicemacro.app.ui.navigation.SavedMealsMode
import com.voicemacro.app.ui.navigation.Screen
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType
import kotlinx.coroutines.launch

private data class MenuEntry(val label: String, val description: String, val glyph: String, val screen: Screen)

private val MENU_SECTIONS: List<Pair<String, List<MenuEntry>>> = listOf(
    "Meals" to listOf(
        MenuEntry("Today", "Rings and today’s log", "◎", Screen.Today),
        MenuEntry("Saved meals", "One-tap re-log", "↻", Screen.SavedMeals(SavedMealsMode.All)),
        MenuEntry("Favourite meals", "Your starred meals", "★", Screen.SavedMeals(SavedMealsMode.Favourites)),
        MenuEntry("Most efficient meals", "Most protein per calorie", "⚡", Screen.SavedMeals(SavedMealsMode.Efficient)),
    ),
    "Settings" to listOf(
        MenuEntry("Goals & targets", "Bulk, cut, maintain", "◆", Screen.Goals),
    ),
)

@Composable
fun TodayScreen(
    todayMeals: List<MealEntry>,
    totals: Macros,
    targets: Macros,
    isMockMode: Boolean,
    voice: VoiceUiState,
    isSaved: (String) -> Boolean,
    onStartRecording: () -> Unit,
    onStopRecording: () -> Unit,
    onVoiceMessage: (String?) -> Unit,
    onSaveStaple: (MealEntry) -> Unit,
    onRemoveMeal: (MealEntry) -> Unit,
    onNavigate: (Screen) -> Unit,
) {
    val context = LocalContext.current
    val haptics = LocalHapticFeedback.current
    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    var mealForActions by remember { mutableStateOf<MealEntry?>(null) }

    val permissionLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        // The permission dialog interrupts the hold, so ask the user to hold again.
        onVoiceMessage(if (granted) "Mic ready. Hold to talk." else "Microphone access is needed to log by voice")
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(drawerContainerColor = VmColors.Surface) {
                Column(Modifier.padding(horizontal = 20.dp, vertical = 20.dp)) {
                    Text("VoiceMacro", style = VmType.Heading, color = VmColors.Ink)
                    Text("Log fast. Hit your protein.", style = VmType.Small, color = VmColors.Muted)
                }
                MENU_SECTIONS.forEach { (title, entries) ->
                    Text(
                        title.uppercase(),
                        style = VmType.Eyebrow,
                        color = VmColors.Muted,
                        modifier = Modifier.padding(start = 28.dp, top = 12.dp, bottom = 4.dp),
                    )
                    entries.forEach { entry ->
                        NavigationDrawerItem(
                            icon = { Text(entry.glyph, style = VmType.Section, color = VmColors.Brand600) },
                            label = {
                                Column {
                                    Text(entry.label, style = VmType.BodyStrong, color = VmColors.Ink)
                                    Text(entry.description, style = VmType.Caption, color = VmColors.Muted)
                                }
                            },
                            selected = entry.screen == Screen.Today,
                            onClick = {
                                scope.launch { drawerState.close() }
                                if (entry.screen != Screen.Today) onNavigate(entry.screen)
                            },
                            colors = NavigationDrawerItemDefaults.colors(selectedContainerColor = VmColors.Brand50),
                            modifier = Modifier.padding(horizontal = 12.dp),
                        )
                    }
                }
            }
        },
    ) {
        Column(Modifier.fillMaxSize()) {
            LazyColumn(
                contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.weight(1f),
            ) {
                item {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                        IconButton(
                            onClick = { scope.launch { drawerState.open() } },
                            modifier = Modifier.semantics { contentDescription = "Open menu" },
                        ) {
                            MenuGlyph(color = VmColors.Ink)
                        }
                        Spacer(Modifier.width(4.dp))
                        Column(Modifier.weight(1f)) {
                            Text(formatTodayHeading(), style = VmType.Label, color = VmColors.Muted)
                            Text("Today", style = VmType.Display, color = VmColors.Ink)
                        }
                        if (isMockMode) Pill("Mock data")
                    }
                }
                item {
                    Spacer(Modifier.height(4.dp))
                    DailyRingsCard(totals = totals, targets = targets)
                }
                item {
                    Spacer(Modifier.height(12.dp))
                    Text("Today’s meals", style = VmType.Heading, color = VmColors.Ink)
                }
                if (todayMeals.isEmpty()) {
                    item {
                        VmCard(modifier = Modifier.fillMaxWidth()) {
                            Text("Nothing logged yet", style = VmType.BodyStrong, color = VmColors.Ink)
                            Text(
                                "Hold the mic and say what you ate, or re-log a staple from the menu.",
                                style = VmType.Small,
                                color = VmColors.Muted,
                            )
                        }
                    }
                } else {
                    items(todayMeals, key = { it.id }) { meal ->
                        MealRow(meal = meal, onLongPress = { mealForActions = meal })
                    }
                    item {
                        Text(
                            "Long-press a meal to save it as a staple or remove it.",
                            style = VmType.Caption,
                            color = VmColors.Muted,
                            modifier = Modifier.fillMaxWidth().padding(top = 4.dp),
                        )
                    }
                }
            }

            HorizontalDivider(color = VmColors.Line)
            Box(Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 12.dp)) {
                HoldToSpeakButton(
                    status = voice.status,
                    elapsedMs = voice.elapsedMs,
                    message = voice.message,
                    onPressStart = {
                        val granted = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
                            PackageManager.PERMISSION_GRANTED
                        if (granted) {
                            haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                            onStartRecording()
                        } else {
                            permissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                        }
                    },
                    onPressEnd = {
                        haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        onStopRecording()
                    },
                )
            }
        }
    }

    mealForActions?.let { meal ->
        val saved = isSaved(meal.name)
        AlertDialog(
            onDismissRequest = { mealForActions = null },
            title = { Text(meal.name, style = VmType.Section) },
            text = {
                Text(
                    if (saved) "Already in your saved meals." else "Save it for one-tap re-logging, or remove it from today.",
                    style = VmType.Small,
                )
            },
            confirmButton = {
                if (!saved) {
                    TextButton(onClick = {
                        onSaveStaple(meal)
                        mealForActions = null
                    }) { Text("Save as staple", style = VmType.Label, color = VmColors.Brand600) }
                }
            },
            dismissButton = {
                TextButton(onClick = {
                    onRemoveMeal(meal)
                    mealForActions = null
                }) { Text("Remove from today", style = VmType.Label, color = VmColors.Accent700) }
            },
            containerColor = VmColors.Surface,
        )
    }
}
