package com.voicemacro.app.ui.screens

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.net.toUri
import com.voicemacro.app.ui.components.LinkButton
import com.voicemacro.app.ui.components.PrimaryButton
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

@Composable
fun OnboardingRateScreen(onContinue: () -> Unit) {
    val context = LocalContext.current
    Column(Modifier.fillMaxSize().padding(horizontal = 24.dp)) {
        Box(contentAlignment = Alignment.Center, modifier = Modifier.weight(1f).fillMaxWidth()) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    repeat(5) { Text("★", style = VmType.Display.copy(fontSize = 44.sp), color = VmColors.Fat) }
                }
                Spacer(Modifier.height(24.dp))
                Text("Help VoiceMacro grow", style = VmType.Title, color = VmColors.Ink, textAlign = TextAlign.Center)
                Spacer(Modifier.height(12.dp))
                Text(
                    "We are a small team building the fastest way to track macros. A quick rating helps other people find us.",
                    style = VmType.Body,
                    color = VmColors.Muted,
                    textAlign = TextAlign.Center,
                )
            }
        }
        PrimaryButton(
            label = "Rate VoiceMacro",
            onClick = {
                openStoreListing(context)
                onContinue()
            },
        )
        LinkButton(label = "Not now", onClick = onContinue, modifier = Modifier.align(Alignment.CenterHorizontally))
        Spacer(Modifier.height(8.dp))
    }
}

private fun openStoreListing(context: Context) {
    val packageName = context.packageName
    val market = Intent(Intent.ACTION_VIEW, "market://details?id=$packageName".toUri())
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    try {
        context.startActivity(market)
    } catch (e: ActivityNotFoundException) {
        val web = Intent(Intent.ACTION_VIEW, "https://play.google.com/store/apps/details?id=$packageName".toUri())
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        try {
            context.startActivity(web)
        } catch (ignored: ActivityNotFoundException) {
            // No store and no browser: nothing to open.
        }
    }
}
