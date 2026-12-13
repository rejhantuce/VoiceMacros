package com.voicemacro.app.domain

import com.voicemacro.app.model.Macros
import com.voicemacro.app.model.MealEntry
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.format.FormatStyle
import java.util.Locale

fun List<MealEntry>.totalMacros(): Macros = fold(Macros.Empty) { total, meal -> total + meal.macros }

/** Meals logged on the device's current local day, newest first. */
fun List<MealEntry>.loggedOn(day: LocalDate, zone: ZoneId = ZoneId.systemDefault()): List<MealEntry> =
    filter { Instant.ofEpochMilli(it.loggedAt).atZone(zone).toLocalDate() == day }
        .sortedByDescending { it.loggedAt }

/** Parses user input into a non-negative whole number, or 0. Drops anything that is not a digit. */
fun toMacroValue(input: String): Int = input.filter(Char::isDigit).take(6).toIntOrNull() ?: 0

/** Grams of protein per 100 kcal. 0 when there are no calories. */
fun proteinPer100Kcal(macros: Macros): Double =
    if (macros.calories <= 0) 0.0 else macros.protein.toDouble() / macros.calories * 100

fun formatProteinDensity(macros: Macros): String =
    String.format(Locale.getDefault(), "%.1f g protein / 100 kcal", proteinPer100Kcal(macros))

fun formatTime(epochMillis: Long): String =
    Instant.ofEpochMilli(epochMillis)
        .atZone(ZoneId.systemDefault())
        .format(DateTimeFormatter.ofLocalizedTime(FormatStyle.SHORT))

fun formatTodayHeading(day: LocalDate = LocalDate.now()): String =
    day.format(DateTimeFormatter.ofPattern("EEEE, MMMM d", Locale.getDefault()))
