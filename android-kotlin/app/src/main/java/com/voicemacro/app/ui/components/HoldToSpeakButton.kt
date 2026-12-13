package com.voicemacro.app.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.voicemacro.app.ui.VoiceStatus
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType
import java.util.Locale

/** The big mic. Press and hold to record, release to send. */
@Composable
fun HoldToSpeakButton(
    status: VoiceStatus,
    elapsedMs: Long,
    message: String?,
    onPressStart: () -> Unit,
    onPressEnd: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val currentStart by rememberUpdatedState(onPressStart)
    val currentEnd by rememberUpdatedState(onPressEnd)
    val recording = status == VoiceStatus.Recording
    val processing = status == VoiceStatus.Processing

    val pulse = rememberInfiniteTransition(label = "pulse")
    val haloScale by pulse.animateFloat(
        initialValue = 1f,
        targetValue = 1.25f,
        animationSpec = infiniteRepeatable(tween(700), RepeatMode.Reverse),
        label = "halo",
    )
    val buttonColor by animateColorAsState(
        targetValue = if (recording) VmColors.Accent500 else VmColors.Brand600,
        label = "mic-color",
    )

    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = modifier.fillMaxWidth()) {
        Box(contentAlignment = Alignment.Center, modifier = Modifier.size(112.dp)) {
            if (recording) {
                Box(
                    Modifier
                        .size(80.dp)
                        .scale(haloScale)
                        .background(VmColors.Accent100, CircleShape),
                )
            }
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(80.dp)
                    .background(buttonColor, CircleShape)
                    .semantics {
                        role = Role.Button
                        contentDescription = "Hold to log a meal"
                    }
                    .pointerInput(processing) {
                        if (!processing) {
                            detectTapGestures(
                                onPress = {
                                    currentStart()
                                    tryAwaitRelease()
                                    currentEnd()
                                },
                            )
                        }
                    },
            ) {
                if (processing) {
                    CircularProgressIndicator(color = VmColors.Surface, strokeWidth = 3.dp, modifier = Modifier.size(32.dp))
                } else {
                    MicGlyph(color = VmColors.Surface)
                }
            }
        }
        Spacer(Modifier.height(4.dp))
        val label = when {
            processing -> "Working out your macros…"
            recording -> String.format(Locale.getDefault(), "Listening… %.1fs", elapsedMs / 1000.0)
            message != null -> message
            else -> "Hold to log a meal"
        }
        Text(
            label,
            style = VmType.Label,
            color = when {
                recording -> VmColors.Accent700
                message != null && !processing -> VmColors.Accent700
                else -> VmColors.Ink
            },
            textAlign = TextAlign.Center,
        )
    }
}
