package com.voicemacro.app.data

import com.voicemacro.app.model.GoalSettings
import com.voicemacro.app.model.GoalType
import com.voicemacro.app.model.Macros
import com.voicemacro.app.model.MealDraft
import com.voicemacro.app.model.MealEntry
import com.voicemacro.app.model.MealSource
import com.voicemacro.app.model.SavedMeal
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

object MockData {
    val goalSettings = GoalSettings(
        goal = GoalType.Maintain,
        weightKg = 80,
        targets = Macros(calories = 2200, protein = 160, carbs = 230, fat = 70),
    )

    private fun todayAt(hour: Int, minute: Int): Long =
        LocalDate.now().atTime(LocalTime.of(hour, minute)).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()

    fun seedMeals(): List<MealEntry> = listOf(
        MealEntry(
            id = "seed-breakfast",
            name = "Greek yogurt with berries and granola",
            macros = Macros(calories = 380, protein = 28, carbs = 45, fat = 9),
            source = MealSource.Voice,
            loggedAt = todayAt(8, 15),
            transcript = "Greek yogurt, a handful of blueberries and some granola",
        ),
        MealEntry(
            id = "seed-lunch",
            name = "Chicken rice bowl",
            macros = Macros(calories = 620, protein = 48, carbs = 70, fat = 14),
            source = MealSource.Voice,
            loggedAt = todayAt(13, 0),
            transcript = "Chicken breast with rice and broccoli",
        ),
    )

    /** Sample responses the mock parser rotates through. */
    val parsedMeals: List<MealDraft> = listOf(
        MealDraft(
            name = "Three scrambled eggs and toast",
            macros = Macros(calories = 390, protein = 24, carbs = 28, fat = 20),
            transcript = "Three scrambled eggs with a slice of whole wheat toast",
        ),
        MealDraft(
            name = "Protein shake with banana",
            macros = Macros(calories = 310, protein = 32, carbs = 35, fat = 4),
            transcript = "A protein shake with one scoop of whey and a banana",
        ),
        MealDraft(
            name = "Salmon, sweet potato and salad",
            macros = Macros(calories = 560, protein = 38, carbs = 42, fat = 24),
            transcript = "Grilled salmon with a sweet potato and a side salad",
        ),
        MealDraft(
            name = "Turkey sandwich",
            macros = Macros(calories = 430, protein = 30, carbs = 46, fat = 12),
            transcript = "A turkey sandwich on sourdough with cheese",
        ),
    )

    fun seedStaples(): List<SavedMeal> {
        val createdAt = System.currentTimeMillis()
        return listOf(
            SavedMeal("staple-shake", "Whey shake with water", Macros(120, 24, 3, 2), isFavourite = true, createdAt = createdAt),
            SavedMeal("staple-oats", "Overnight oats with whey", Macros(450, 35, 55, 10), isFavourite = true, createdAt = createdAt),
            SavedMeal("staple-chicken", "Chicken breast, rice and broccoli", Macros(600, 50, 65, 12), isFavourite = false, createdAt = createdAt),
            SavedMeal("staple-skyr", "Skyr with honey", Macros(220, 22, 28, 1), isFavourite = false, createdAt = createdAt),
            SavedMeal("staple-pasta", "Pasta with tuna and tomato", Macros(650, 38, 90, 14), isFavourite = false, createdAt = createdAt),
        )
    }
}
