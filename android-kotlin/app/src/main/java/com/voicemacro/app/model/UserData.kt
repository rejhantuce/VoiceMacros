package com.voicemacro.app.model

/** Everything VoiceMacro keeps about the user. Persisted as one document by a UserDataStore. */
data class UserData(
    val meals: List<MealEntry>,
    val staples: List<SavedMeal>,
    val goals: GoalSettings,
    val onboardingComplete: Boolean,
)
