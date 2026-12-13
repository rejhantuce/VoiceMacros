package com.voicemacro.app.domain

import com.voicemacro.app.model.GoalType
import com.voicemacro.app.model.Macros
import kotlin.math.roundToInt

private data class GoalProfile(
    /** Multiplier on estimated maintenance calories. */
    val calorieFactor: Double,
    val proteinPerKg: Double,
    val fatPerKg: Double,
)

private fun GoalType.profile(): GoalProfile = when (this) {
    GoalType.Cut -> GoalProfile(calorieFactor = 0.8, proteinPerKg = 2.2, fatPerKg = 0.7)
    GoalType.Maintain -> GoalProfile(calorieFactor = 1.0, proteinPerKg = 1.8, fatPerKg = 0.9)
    GoalType.Recomp -> GoalProfile(calorieFactor = 0.95, proteinPerKg = 2.2, fatPerKg = 0.8)
    GoalType.Bulk -> GoalProfile(calorieFactor = 1.1, proteinPerKg = 2.0, fatPerKg = 1.0)
}

/** Rough maintenance estimate for a moderately active adult. */
private const val MAINTENANCE_KCAL_PER_KG = 33

const val MIN_WEIGHT_KG = 30
const val MAX_WEIGHT_KG = 300

/**
 * Suggested daily targets for a goal and body weight. A starting point the user sees and can
 * edit, not a prescription. Carbs fill the calories left after protein and fat.
 */
fun suggestTargets(goal: GoalType, weightKg: Int): Macros {
    val weight = weightKg.coerceIn(MIN_WEIGHT_KG, MAX_WEIGHT_KG).toDouble()
    val profile = goal.profile()
    val calories = ((weight * MAINTENANCE_KCAL_PER_KG * profile.calorieFactor) / 10).roundToInt() * 10
    val protein = (weight * profile.proteinPerKg).roundToInt()
    val fat = (weight * profile.fatPerKg).roundToInt()
    val carbs = ((calories - protein * 4 - fat * 9) / 4.0).roundToInt().coerceAtLeast(0)
    return Macros(calories = calories, protein = protein, carbs = carbs, fat = fat)
}

/** Calories implied by the macro grams (4/4/9 kcal per gram). */
fun caloriesFromMacros(macros: Macros): Int = macros.protein * 4 + macros.carbs * 4 + macros.fat * 9
