package com.voicemacro.app.ui

import androidx.compose.runtime.mutableStateListOf
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.voicemacro.app.AppContainer
import com.voicemacro.app.config.AppConfig
import com.voicemacro.app.data.MockData
import com.voicemacro.app.model.GoalSettings
import com.voicemacro.app.model.Macros
import com.voicemacro.app.model.MealDraft
import com.voicemacro.app.model.MealEntry
import com.voicemacro.app.model.MealSource
import com.voicemacro.app.model.SavedMeal
import com.voicemacro.app.model.UserData
import com.voicemacro.app.ui.navigation.Screen
import com.voicemacro.app.voice.MealParseException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.io.File
import java.util.UUID

enum class VoiceStatus { Idle, Recording, Processing }

data class VoiceUiState(
    val status: VoiceStatus = VoiceStatus.Idle,
    val elapsedMs: Long = 0,
    val message: String? = null,
)

data class AppUiState(
    val loaded: Boolean = false,
    val data: UserData = UserData(
        meals = emptyList(),
        staples = emptyList(),
        goals = MockData.goalSettings,
        onboardingComplete = false,
    ),
    /** The voice-parsed meal waiting on the confirmation card. */
    val pendingDraft: MealDraft? = null,
)

class AppViewModel(private val container: AppContainer) : ViewModel() {
    val config: AppConfig get() = container.config

    private val _state = MutableStateFlow(AppUiState())
    val state: StateFlow<AppUiState> = _state.asStateFlow()

    private val _voice = MutableStateFlow(VoiceUiState())
    val voice: StateFlow<VoiceUiState> = _voice.asStateFlow()

    /** Navigation back stack. Snapshot state, so Compose recomposes when it changes. */
    val backStack = mutableStateListOf<Screen>()

    init {
        viewModelScope.launch {
            val data = container.dataStore.load()
            _state.update { it.copy(loaded = true, data = data) }
            backStack.add(if (data.onboardingComplete) Screen.Today else Screen.OnboardingValue)
        }
    }

    // region Navigation

    fun navigate(screen: Screen) {
        backStack.add(screen)
    }

    /** Returns false when there is nowhere to go back to (the activity should close). */
    fun goBack(): Boolean {
        if (backStack.size <= 1) return false
        val leaving = backStack.removeAt(backStack.lastIndex)
        if (leaving == Screen.ConfirmMeal) {
            _state.update { it.copy(pendingDraft = null) }
        }
        return true
    }

    private fun resetTo(vararg screens: Screen) {
        backStack.clear()
        backStack.addAll(screens)
    }

    // endregion

    // region User data

    private fun mutate(transform: (UserData) -> UserData) {
        val updated = transform(_state.value.data)
        _state.update { it.copy(data = updated) }
        viewModelScope.launch { container.dataStore.save(updated) }
    }

    fun addMeal(name: String, macros: Macros, source: MealSource, transcript: String? = null) {
        val entry = MealEntry(
            id = UUID.randomUUID().toString(),
            name = name.trim().ifEmpty { "Meal" },
            macros = macros,
            source = source,
            loggedAt = System.currentTimeMillis(),
            transcript = transcript,
        )
        mutate { it.copy(meals = it.meals + entry) }
    }

    fun removeMeal(id: String) = mutate { data -> data.copy(meals = data.meals.filterNot { it.id == id }) }

    /** One-tap re-log of a Saved Staple. Uses the saved numbers: zero AI calls. */
    fun relog(staple: SavedMeal) = addMeal(staple.name, staple.macros, MealSource.Staple)

    fun isSaved(name: String): Boolean =
        _state.value.data.staples.any { it.name.equals(name.trim(), ignoreCase = true) }

    fun saveStaple(name: String, macros: Macros) {
        if (isSaved(name)) return
        val staple = SavedMeal(
            id = UUID.randomUUID().toString(),
            name = name.trim(),
            macros = macros,
            isFavourite = false,
            createdAt = System.currentTimeMillis(),
        )
        mutate { it.copy(staples = it.staples + staple) }
    }

    fun toggleFavourite(id: String) = mutate { data ->
        data.copy(staples = data.staples.map { if (it.id == id) it.copy(isFavourite = !it.isFavourite) else it })
    }

    fun deleteStaple(id: String) = mutate { data -> data.copy(staples = data.staples.filterNot { it.id == id }) }

    fun saveGoals(goals: GoalSettings) = mutate { it.copy(goals = goals) }

    // endregion

    // region Confirmation card

    fun updateDraft(draft: MealDraft) {
        _state.update { it.copy(pendingDraft = draft) }
    }

    fun confirmDraft(saveAsStaple: Boolean) {
        val draft = _state.value.pendingDraft ?: return
        addMeal(draft.name, draft.macros, MealSource.Voice, draft.transcript)
        if (saveAsStaple) saveStaple(draft.name.ifBlank { "Meal" }, draft.macros)
        goBack()
    }

    fun discardDraft() {
        goBack()
    }

    // endregion

    // region Onboarding

    /** Paywall unlocked: land on Today with the goals page on top so new users set targets first. */
    fun completeOnboarding() {
        mutate { it.copy(onboardingComplete = true) }
        resetTo(Screen.Today, Screen.Goals)
    }

    // endregion

    // region Hold to speak

    private var recordingStartedAt: Long? = null
    private var noAudio = false
    private var timerJob: Job? = null

    fun setVoiceMessage(message: String?) {
        _voice.update { it.copy(message = message) }
    }

    /** Finger down on the mic. The caller has already checked the RECORD_AUDIO permission. */
    fun startRecording() {
        if (_voice.value.status != VoiceStatus.Idle) return
        noAudio = false
        try {
            container.audioRecorder.start()
        } catch (e: Exception) {
            if (!config.isMockMode) {
                _voice.update { it.copy(message = "Could not start recording. Is another app using the mic?") }
                return
            }
            // Mock mode carries on without audio (emulators without a microphone).
            noAudio = true
        }
        val startedAt = System.currentTimeMillis()
        recordingStartedAt = startedAt
        _voice.value = VoiceUiState(status = VoiceStatus.Recording)
        timerJob = viewModelScope.launch {
            while (true) {
                delay(100)
                val elapsed = System.currentTimeMillis() - startedAt
                _voice.update { it.copy(elapsedMs = elapsed) }
                if (elapsed >= MAX_RECORDING_MS) {
                    finishRecording()
                    break
                }
            }
        }
    }

    /** Finger up. */
    fun stopRecording() = finishRecording()

    private fun finishRecording() {
        val startedAt = recordingStartedAt ?: return
        recordingStartedAt = null
        timerJob?.cancel()
        timerJob = null

        val audio: File? = if (noAudio) null else container.audioRecorder.stop()
        val duration = System.currentTimeMillis() - startedAt
        if (duration < MIN_RECORDING_MS) {
            audio?.delete()
            _voice.value = VoiceUiState(message = "Hold the button while you talk")
            return
        }

        _voice.value = VoiceUiState(status = VoiceStatus.Processing)
        viewModelScope.launch {
            try {
                val draft = container.mealParser.parseRecording(audio)
                _state.update { it.copy(pendingDraft = draft) }
                navigate(Screen.ConfirmMeal)
                _voice.value = VoiceUiState()
            } catch (e: CancellationException) {
                throw e
            } catch (e: MealParseException) {
                _voice.value = VoiceUiState(message = e.message)
            } catch (e: Exception) {
                _voice.value = VoiceUiState(message = "Could not understand that meal. Please try again.")
            } finally {
                audio?.delete()
            }
        }
    }

    override fun onCleared() {
        container.audioRecorder.cancel()
        super.onCleared()
    }

    // endregion

    companion object {
        /** Releases shorter than this are treated as accidental taps. */
        const val MIN_RECORDING_MS = 400L
        /** Safety cap so a stuck press never records forever. */
        const val MAX_RECORDING_MS = 15_000L
    }
}
