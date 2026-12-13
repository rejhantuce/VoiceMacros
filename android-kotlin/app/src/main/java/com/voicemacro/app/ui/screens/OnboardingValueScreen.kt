package com.voicemacro.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.voicemacro.app.model.Macros
import com.voicemacro.app.ui.components.DailyRingsCard
import com.voicemacro.app.ui.components.LinkButton
import com.voicemacro.app.ui.components.MicGlyph
import com.voicemacro.app.ui.components.PrimaryButton
import com.voicemacro.app.ui.components.StepDots
import com.voicemacro.app.ui.components.VmCard
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

private enum class SlideArt { Speak, Confirm, Protein }

private data class ValueSlide(val art: SlideArt, val eyebrow: String, val title: String, val body: String)

private val VALUE_SLIDES = listOf(
    ValueSlide(
        SlideArt.Speak,
        "Log in 5 seconds",
        "Just say what you ate",
        "Hold the mic, say “two eggs, toast and a coffee”, and VoiceMacro works out the calories, protein, carbs and fat.",
    ),
    ValueSlide(
        SlideArt.Confirm,
        "You stay in control",
        "Check it, tweak it, save it",
        "Every meal lands on an editable card first, so the numbers in your log are always the ones you agreed to.",
    ),
    ValueSlide(
        SlideArt.Protein,
        "Hit your numbers",
        "Protein and calories at a glance",
        "Two rings show exactly how much is left today. Re-log your usual meals with one tap from Saved Staples.",
    ),
)

@Composable
fun OnboardingValueScreen(onFinished: () -> Unit) {
    var index by rememberSaveable { mutableIntStateOf(0) }
    val slide = VALUE_SLIDES[index]
    val isLast = index == VALUE_SLIDES.lastIndex

    Column(Modifier.fillMaxSize().padding(horizontal = 24.dp)) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth().height(56.dp),
        ) {
            StepDots(count = VALUE_SLIDES.size, activeIndex = index, modifier = Modifier.weight(1f))
            if (!isLast) LinkButton(label = "Skip", onClick = onFinished)
        }
        Box(contentAlignment = Alignment.Center, modifier = Modifier.weight(1f).fillMaxWidth()) {
            SlideArtwork(slide.art)
        }
        Text(slide.eyebrow.uppercase(), style = VmType.Eyebrow, color = VmColors.Protein)
        Spacer(Modifier.height(8.dp))
        Text(slide.title, style = VmType.Title, color = VmColors.Ink)
        Spacer(Modifier.height(12.dp))
        Text(slide.body, style = VmType.Body, color = VmColors.Muted)
        Spacer(Modifier.height(32.dp))
        PrimaryButton(
            label = if (isLast) "Get started" else "Continue",
            onClick = { if (isLast) onFinished() else index += 1 },
        )
        Spacer(Modifier.height(16.dp))
    }
}

@Composable
private fun SlideArtwork(art: SlideArt) {
    when (art) {
        SlideArt.Speak -> Column(horizontalAlignment = Alignment.CenterHorizontally) {
            VmCard(corner = 20.dp) {
                Text("“Two eggs, a slice of toast\nand a flat white”", style = VmType.Body, color = VmColors.Ink)
            }
            Spacer(Modifier.height(28.dp))
            Box(contentAlignment = Alignment.Center, modifier = Modifier.size(104.dp).background(VmColors.Brand100, CircleShape)) {
                Box(contentAlignment = Alignment.Center, modifier = Modifier.size(72.dp).background(VmColors.Brand600, CircleShape)) {
                    MicGlyph(color = VmColors.Surface, size = 28.dp)
                }
            }
        }
        SlideArt.Confirm -> VmCard(modifier = Modifier.fillMaxWidth(0.85f)) {
            Text("Two eggs and toast", style = VmType.Section, color = VmColors.Ink)
            Spacer(Modifier.height(12.dp))
            listOf(
                Triple("Calories", "320 kcal", VmColors.Calories),
                Triple("Protein", "19 g", VmColors.Protein),
                Triple("Carbs", "24 g", VmColors.Carbs),
                Triple("Fat", "16 g", VmColors.Fat),
            ).forEach { (label, value, color) ->
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp)
                        .background(VmColors.Canvas, RoundedCornerShape(12.dp))
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                ) {
                    Box(Modifier.size(10.dp).background(color, CircleShape))
                    Text(label, style = VmType.Label, color = VmColors.Muted, modifier = Modifier.weight(1f))
                    Text(value, style = VmType.BodyStrong, color = VmColors.Ink)
                }
            }
        }
        SlideArt.Protein -> DailyRingsCard(
            totals = Macros(calories = 1540, protein = 118, carbs = 160, fat = 52),
            targets = Macros(calories = 2200, protein = 160, carbs = 230, fat = 70),
        )
    }
}
