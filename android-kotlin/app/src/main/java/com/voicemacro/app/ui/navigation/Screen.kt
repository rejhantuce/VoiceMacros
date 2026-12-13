package com.voicemacro.app.ui.navigation

enum class SavedMealsMode(val title: String, val subtitle: String) {
    All("Saved meals", "Tap to log again. No AI needed."),
    Favourites("Favourite meals", "Your starred staples."),
    Efficient("Most efficient meals", "Most protein per calorie first."),
}

/** Every screen in the app. The back stack lives in AppViewModel so it survives rotation. */
sealed interface Screen {
    data object Today : Screen
    data object ConfirmMeal : Screen
    data class SavedMeals(val mode: SavedMealsMode) : Screen
    data object Goals : Screen
    data object OnboardingValue : Screen
    data object OnboardingRate : Screen
    data object OnboardingPaywall : Screen
}
