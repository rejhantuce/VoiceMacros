package com.voicemacro.app.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.voicemacro.app.domain.loggedOn
import com.voicemacro.app.domain.totalMacros
import com.voicemacro.app.purchases.PurchasesService
import com.voicemacro.app.ui.navigation.Screen
import com.voicemacro.app.ui.screens.ConfirmMealScreen
import com.voicemacro.app.ui.screens.GoalsScreen
import com.voicemacro.app.ui.screens.OnboardingPaywallScreen
import com.voicemacro.app.ui.screens.OnboardingRateScreen
import com.voicemacro.app.ui.screens.OnboardingValueScreen
import com.voicemacro.app.ui.screens.SavedMealsScreen
import com.voicemacro.app.ui.screens.TodayScreen
import com.voicemacro.app.ui.theme.VmColors
import java.time.LocalDate

@Composable
fun VoiceMacroAppRoot(viewModel: AppViewModel, purchases: PurchasesService, onExit: () -> Unit) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val voice by viewModel.voice.collectAsStateWithLifecycle()
    val screen = viewModel.backStack.lastOrNull()

    BackHandler(enabled = screen != null) {
        if (!viewModel.goBack()) onExit()
    }

    Box(
        Modifier
            .fillMaxSize()
            .background(VmColors.Canvas)
            .windowInsetsPadding(WindowInsets.safeDrawing),
    ) {
        if (!state.loaded || screen == null) return@Box
        val data = state.data

        when (screen) {
            Screen.Today -> {
                val today = LocalDate.now()
                val todayMeals = remember(data.meals, today) { data.meals.loggedOn(today) }
                TodayScreen(
                    todayMeals = todayMeals,
                    totals = todayMeals.totalMacros(),
                    targets = data.goals.targets,
                    isMockMode = viewModel.config.isMockMode,
                    voice = voice,
                    isSaved = viewModel::isSaved,
                    onStartRecording = viewModel::startRecording,
                    onStopRecording = viewModel::stopRecording,
                    onVoiceMessage = viewModel::setVoiceMessage,
                    onSaveStaple = { viewModel.saveStaple(it.name, it.macros) },
                    onRemoveMeal = { viewModel.removeMeal(it.id) },
                    onNavigate = viewModel::navigate,
                )
            }

            Screen.ConfirmMeal -> ConfirmMealScreen(
                draft = state.pendingDraft,
                isSaved = viewModel::isSaved,
                onChange = viewModel::updateDraft,
                onSave = viewModel::confirmDraft,
                onDiscard = viewModel::discardDraft,
            )

            is Screen.SavedMeals -> SavedMealsScreen(
                mode = screen.mode,
                staples = data.staples,
                onRelog = viewModel::relog,
                onToggleFavourite = { viewModel.toggleFavourite(it.id) },
                onDelete = { viewModel.deleteStaple(it.id) },
                onBack = { viewModel.goBack() },
            )

            Screen.Goals -> GoalsScreen(
                current = data.goals,
                onSave = {
                    viewModel.saveGoals(it)
                    viewModel.goBack()
                },
                onBack = { viewModel.goBack() },
            )

            Screen.OnboardingValue -> OnboardingValueScreen(onFinished = { viewModel.navigate(Screen.OnboardingRate) })

            Screen.OnboardingRate -> OnboardingRateScreen(onContinue = { viewModel.navigate(Screen.OnboardingPaywall) })

            Screen.OnboardingPaywall -> OnboardingPaywallScreen(
                purchases = purchases,
                onUnlocked = viewModel::completeOnboarding,
            )
        }
    }
}
