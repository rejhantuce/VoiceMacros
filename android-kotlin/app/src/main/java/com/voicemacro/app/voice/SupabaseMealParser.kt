package com.voicemacro.app.voice

import com.voicemacro.app.model.Macros
import com.voicemacro.app.model.MealDraft
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONException
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID
import kotlin.math.roundToInt

/**
 * Uploads the clip to the `parse-meal` Supabase Edge Function as multipart field `audio` and reads
 * back `{ name, transcript, macros: { calories, protein, carbs, fat } }` or `{ error }`.
 * Only the public Supabase URL and anon/publishable key are used here.
 */
class SupabaseMealParser(supabaseUrl: String, private val supabaseKey: String) : MealParser {
    private val endpoint = "${supabaseUrl.trimEnd('/')}/functions/v1/parse-meal"

    override suspend fun parseRecording(audio: File?): MealDraft = withContext(Dispatchers.IO) {
        if (audio == null || !audio.exists()) {
            throw MealParseException("No recording was captured. Hold the button and try again.")
        }
        val boundary = "VoiceMacro-${UUID.randomUUID()}"
        val connection = (URL(endpoint).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            doOutput = true
            connectTimeout = CONNECT_TIMEOUT_MS
            readTimeout = READ_TIMEOUT_MS
            setRequestProperty("apikey", supabaseKey)
            // Legacy anon keys are JWTs and also go in Authorization; new publishable keys only use `apikey`.
            if (supabaseKey.startsWith("eyJ")) {
                setRequestProperty("Authorization", "Bearer $supabaseKey")
            }
            setRequestProperty("Content-Type", "multipart/form-data; boundary=$boundary")
        }
        try {
            val status = try {
                connection.outputStream.use { out ->
                    val head = "--$boundary\r\n" +
                        "Content-Disposition: form-data; name=\"audio\"; filename=\"meal.m4a\"\r\n" +
                        "Content-Type: audio/m4a\r\n\r\n"
                    out.write(head.toByteArray())
                    audio.inputStream().use { it.copyTo(out) }
                    out.write("\r\n--$boundary--\r\n".toByteArray())
                }
                connection.responseCode
            } catch (e: IOException) {
                throw MealParseException("Could not reach the server. Check your connection and try again.")
            }

            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val text = try {
                stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            } catch (e: IOException) {
                ""
            }
            val body = try {
                JSONObject(text)
            } catch (e: JSONException) {
                null
            }

            if (status !in 200..299) {
                val error = body?.optString("error")?.takeIf { it.isNotBlank() }
                throw MealParseException(error ?: "Could not read that meal. Please try again.")
            }
            body?.let(::parseMealDraftJson)
                ?: throw MealParseException("Got an unexpected answer from the server. Please try again.")
        } finally {
            connection.disconnect()
        }
    }

    private companion object {
        const val CONNECT_TIMEOUT_MS = 10_000
        const val READ_TIMEOUT_MS = 25_000
    }
}

private fun JSONObject.macroValue(key: String): Int? {
    val value = (opt(key) as? Number)?.toDouble() ?: return null
    return if (value.isFinite()) value.roundToInt().coerceAtLeast(0) else null
}

/** Validates the Edge Function's JSON into a MealDraft, or returns null. */
fun parseMealDraftJson(body: JSONObject): MealDraft? {
    val name = body.opt("name") as? String ?: return null
    val transcript = body.opt("transcript") as? String ?: return null
    val raw = body.optJSONObject("macros") ?: return null
    val macros = Macros(
        calories = raw.macroValue("calories") ?: return null,
        protein = raw.macroValue("protein") ?: return null,
        carbs = raw.macroValue("carbs") ?: return null,
        fat = raw.macroValue("fat") ?: return null,
    )
    return MealDraft(name = name, macros = macros, transcript = transcript)
}
