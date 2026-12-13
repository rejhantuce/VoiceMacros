package com.voicemacro.app.model

/** What the user is training for. Drives the suggested daily targets. */
enum class GoalType(val title: String, val description: String) {
    Cut("Cutting", "Lose fat while keeping muscle"),
    Maintain("Maintaining", "Hold your weight steady"),
    Recomp("Recomposition", "Lose fat and build muscle slowly"),
    Bulk("Bulking", "Gain muscle with a calorie surplus"),
}

data class GoalSettings(
    val goal: GoalType,
    /** Body weight in whole kilograms. */
    val weightKg: Int,
    /** Daily targets the user confirmed. Never recomputed without the user seeing it. */
    val targets: Macros,
)
