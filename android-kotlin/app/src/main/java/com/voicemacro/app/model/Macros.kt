package com.voicemacro.app.model

/** Macro values. Calories in kcal, the rest in grams. Always whole numbers. */
data class Macros(
    val calories: Int,
    val protein: Int,
    val carbs: Int,
    val fat: Int,
) {
    operator fun plus(other: Macros): Macros = Macros(
        calories = calories + other.calories,
        protein = protein + other.protein,
        carbs = carbs + other.carbs,
        fat = fat + other.fat,
    )

    companion object {
        val Empty = Macros(calories = 0, protein = 0, carbs = 0, fat = 0)
    }
}

enum class MacroKey(val label: String, val unit: String) {
    Calories("Calories", "kcal"),
    Protein("Protein", "g"),
    Carbs("Carbs", "g"),
    Fat("Fat", "g"),
}

fun Macros.get(key: MacroKey): Int = when (key) {
    MacroKey.Calories -> calories
    MacroKey.Protein -> protein
    MacroKey.Carbs -> carbs
    MacroKey.Fat -> fat
}

fun Macros.with(key: MacroKey, value: Int): Macros = when (key) {
    MacroKey.Calories -> copy(calories = value)
    MacroKey.Protein -> copy(protein = value)
    MacroKey.Carbs -> copy(carbs = value)
    MacroKey.Fat -> copy(fat = value)
}

enum class MealSource { Voice, Staple, Manual }

/** A meal saved to the daily log. */
data class MealEntry(
    val id: String,
    val name: String,
    val macros: Macros,
    val source: MealSource,
    /** Epoch milliseconds of when the meal was logged. */
    val loggedAt: Long,
    /** What the user said, when logged by voice. */
    val transcript: String? = null,
)

/** A meal parsed from voice, waiting for the user to confirm it on the macro card. */
data class MealDraft(
    val name: String,
    val macros: Macros,
    /** What speech-to-text heard. Shown on the card so the user can spot mishearings. */
    val transcript: String,
    /** True when the draft is canned mock data, not derived from the user's speech. */
    val isSample: Boolean = false,
)

/** A meal the user saved for one-tap re-logging (a "Saved Staple"). Re-logging makes no AI calls. */
data class SavedMeal(
    val id: String,
    val name: String,
    val macros: Macros,
    val isFavourite: Boolean,
    /** Epoch milliseconds of when the meal was saved. */
    val createdAt: Long,
)
