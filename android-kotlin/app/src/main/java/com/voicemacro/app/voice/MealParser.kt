package com.voicemacro.app.voice

import com.voicemacro.app.config.AppConfig
import com.voicemacro.app.data.MockData
import com.voicemacro.app.model.MealDraft
import kotlinx.coroutines.delay
import java.io.File

/**
 * Turns a voice recording into a meal draft. The real implementation calls the `parse-meal`
 * Supabase Edge Function (speech-to-text + LLM), so AI keys never touch the client.
 */
interface MealParser {
    /** [audio] is null when no audio could be recorded (e.g. an emulator without a mic in mock mode). */
    suspend fun parseRecording(audio: File?): MealDraft
}

/** A user-facing parse failure. [message] is safe to show on screen. */
class MealParseException(message: String) : Exception(message)

/** Offline parser: waits a moment, then returns the next sample meal. */
class MockMealParser : MealParser {
    private var index = 0

    override suspend fun parseRecording(audio: File?): MealDraft {
        delay(MOCK_LATENCY_MS)
        val draft = MockData.parsedMeals[index % MockData.parsedMeals.size]
        index += 1
        return draft.copy(isSample = true)
    }

    private companion object {
        const val MOCK_LATENCY_MS = 900L
    }
}

fun createMealParser(config: AppConfig): MealParser {
    val url = config.supabaseUrl
    val key = config.supabaseAnonKey
    return if (url != null && key != null) SupabaseMealParser(url, key) else MockMealParser()
}
