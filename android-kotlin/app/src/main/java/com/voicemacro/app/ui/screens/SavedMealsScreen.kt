package com.voicemacro.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.voicemacro.app.domain.formatProteinDensity
import com.voicemacro.app.domain.proteinPer100Kcal
import com.voicemacro.app.model.SavedMeal
import com.voicemacro.app.ui.components.SavedMealRow
import com.voicemacro.app.ui.components.ScreenHeader
import com.voicemacro.app.ui.components.VmCard
import com.voicemacro.app.ui.navigation.SavedMealsMode
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType
import kotlinx.coroutines.delay

/** Saved Staples, favourites, or staples ranked by protein per calorie. Re-logging makes no AI calls. */
@Composable
fun SavedMealsScreen(
    mode: SavedMealsMode,
    staples: List<SavedMeal>,
    onRelog: (SavedMeal) -> Unit,
    onToggleFavourite: (SavedMeal) -> Unit,
    onDelete: (SavedMeal) -> Unit,
    onBack: () -> Unit,
) {
    val shown = when (mode) {
        SavedMealsMode.All -> staples.sortedWith(compareByDescending<SavedMeal> { it.isFavourite }.thenBy { it.name.lowercase() })
        SavedMealsMode.Favourites -> staples.filter { it.isFavourite }.sortedBy { it.name.lowercase() }
        SavedMealsMode.Efficient -> staples.filter { it.macros.calories > 0 }.sortedByDescending { proteinPer100Kcal(it.macros) }
    }
    var justLoggedId by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(justLoggedId) {
        if (justLoggedId != null) {
            delay(1500)
            justLoggedId = null
        }
    }

    Column(Modifier.fillMaxSize()) {
        ScreenHeader(title = mode.title, subtitle = mode.subtitle, onBack = onBack)
        LazyColumn(
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.fillMaxWidth().weight(1f),
        ) {
            if (shown.isEmpty()) {
                item {
                    VmCard(modifier = Modifier.fillMaxWidth()) {
                        Text(
                            when (mode) {
                                SavedMealsMode.Favourites -> "No favourites yet"
                                else -> "No saved meals yet"
                            },
                            style = VmType.BodyStrong,
                            color = VmColors.Ink,
                        )
                        Text(
                            when (mode) {
                                SavedMealsMode.Favourites -> "Tap the star on a saved meal to add it here."
                                else -> "Long-press a meal on Today, or tick “save as a staple” when you confirm one."
                            },
                            style = VmType.Small,
                            color = VmColors.Muted,
                        )
                    }
                }
            }
            items(shown, key = { it.id }) { meal ->
                val m = meal.macros
                val detail = if (mode == SavedMealsMode.Efficient) {
                    formatProteinDensity(m)
                } else {
                    "${m.protein}g protein · ${m.calories} kcal · C ${m.carbs}g · F ${m.fat}g"
                }
                SavedMealRow(
                    meal = meal,
                    detail = detail,
                    justLogged = justLoggedId == meal.id,
                    onRelog = {
                        onRelog(meal)
                        justLoggedId = meal.id
                    },
                    onToggleFavourite = { onToggleFavourite(meal) },
                    onDelete = { onDelete(meal) },
                )
            }
        }
    }
}
