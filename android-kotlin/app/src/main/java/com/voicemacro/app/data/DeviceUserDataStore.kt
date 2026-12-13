package com.voicemacro.app.data

import android.content.Context
import com.voicemacro.app.model.GoalSettings
import com.voicemacro.app.model.GoalType
import com.voicemacro.app.model.Macros
import com.voicemacro.app.model.MealEntry
import com.voicemacro.app.model.MealSource
import com.voicemacro.app.model.SavedMeal
import com.voicemacro.app.model.UserData
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject
import java.io.File
import java.io.IOException

/** Keeps user data in one JSON file in the app's private storage. Works offline, no accounts. */
class DeviceUserDataStore(
    context: Context,
    /** Fills a first launch with sample meals and staples (mock mode). */
    private val seedWithSamples: Boolean,
) : UserDataStore {

    private val file = File(context.filesDir, FILE_NAME)
    private val mutex = Mutex()

    override suspend fun load(): UserData = withContext(Dispatchers.IO) {
        mutex.withLock {
            val stored = if (file.exists()) {
                try {
                    decode(JSONObject(file.readText()))
                } catch (e: JSONException) {
                    null
                } catch (e: IOException) {
                    null
                }
            } else {
                null
            }
            stored ?: initialData()
        }
    }

    override suspend fun save(data: UserData) {
        withContext(Dispatchers.IO) {
            mutex.withLock {
                // Write to a temp file first so a crash mid-write never corrupts the log.
                val temp = File(file.parentFile, "$FILE_NAME.tmp")
                temp.writeText(encode(data).toString())
                if (!temp.renameTo(file)) {
                    file.writeText(temp.readText())
                    temp.delete()
                }
            }
        }
    }

    private fun initialData(): UserData = UserData(
        meals = if (seedWithSamples) MockData.seedMeals() else emptyList(),
        staples = if (seedWithSamples) MockData.seedStaples() else emptyList(),
        goals = MockData.goalSettings,
        onboardingComplete = false,
    )

    private companion object {
        const val FILE_NAME = "voicemacro-user-data.json"
        const val VERSION = 1

        fun encodeMacros(m: Macros) = JSONObject()
            .put("calories", m.calories)
            .put("protein", m.protein)
            .put("carbs", m.carbs)
            .put("fat", m.fat)

        fun decodeMacros(o: JSONObject) = Macros(
            calories = o.getInt("calories"),
            protein = o.getInt("protein"),
            carbs = o.getInt("carbs"),
            fat = o.getInt("fat"),
        )

        fun encode(data: UserData): JSONObject {
            val meals = JSONArray()
            data.meals.forEach { meal ->
                meals.put(
                    JSONObject()
                        .put("id", meal.id)
                        .put("name", meal.name)
                        .put("macros", encodeMacros(meal.macros))
                        .put("source", meal.source.name)
                        .put("loggedAt", meal.loggedAt)
                        .put("transcript", meal.transcript ?: JSONObject.NULL),
                )
            }
            val staples = JSONArray()
            data.staples.forEach { staple ->
                staples.put(
                    JSONObject()
                        .put("id", staple.id)
                        .put("name", staple.name)
                        .put("macros", encodeMacros(staple.macros))
                        .put("isFavourite", staple.isFavourite)
                        .put("createdAt", staple.createdAt),
                )
            }
            val goals = JSONObject()
                .put("goal", data.goals.goal.name)
                .put("weightKg", data.goals.weightKg)
                .put("targets", encodeMacros(data.goals.targets))
            return JSONObject()
                .put("version", VERSION)
                .put("meals", meals)
                .put("staples", staples)
                .put("goals", goals)
                .put("onboardingComplete", data.onboardingComplete)
        }

        fun decode(root: JSONObject): UserData {
            val mealsJson = root.getJSONArray("meals")
            val meals = (0 until mealsJson.length()).map { i ->
                val o = mealsJson.getJSONObject(i)
                MealEntry(
                    id = o.getString("id"),
                    name = o.getString("name"),
                    macros = decodeMacros(o.getJSONObject("macros")),
                    source = MealSource.entries.firstOrNull { it.name == o.optString("source") } ?: MealSource.Manual,
                    loggedAt = o.getLong("loggedAt"),
                    transcript = if (o.isNull("transcript")) null else o.optString("transcript"),
                )
            }
            val staplesJson = root.getJSONArray("staples")
            val staples = (0 until staplesJson.length()).map { i ->
                val o = staplesJson.getJSONObject(i)
                SavedMeal(
                    id = o.getString("id"),
                    name = o.getString("name"),
                    macros = decodeMacros(o.getJSONObject("macros")),
                    isFavourite = o.optBoolean("isFavourite", false),
                    createdAt = o.getLong("createdAt"),
                )
            }
            val goalsJson = root.getJSONObject("goals")
            val goals = GoalSettings(
                goal = GoalType.entries.firstOrNull { it.name == goalsJson.optString("goal") } ?: GoalType.Maintain,
                weightKg = goalsJson.getInt("weightKg"),
                targets = decodeMacros(goalsJson.getJSONObject("targets")),
            )
            return UserData(
                meals = meals,
                staples = staples,
                goals = goals,
                onboardingComplete = root.optBoolean("onboardingComplete", false),
            )
        }
    }
}
