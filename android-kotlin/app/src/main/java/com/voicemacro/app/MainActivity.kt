package com.voicemacro.app

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.voicemacro.app.ui.AppViewModel
import com.voicemacro.app.ui.VoiceMacroAppRoot
import com.voicemacro.app.ui.theme.VoiceMacroTheme

/**
 * VoiceMacro: hold the mic, say what you ate, confirm the macro card, and it lands in today's log.
 * Everything runs offline with mock data until Supabase and RevenueCat keys are set in local.properties.
 */
class MainActivity : ComponentActivity() {

    private val container: AppContainer
        get() = (application as VoiceMacroApplication).container

    private val viewModel: AppViewModel by viewModels {
        viewModelFactory { initializer { AppViewModel(container) } }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Light canvas everywhere, so keep dark status/navigation bar icons.
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT),
        )
        setContent {
            VoiceMacroTheme {
                VoiceMacroAppRoot(
                    viewModel = viewModel,
                    purchases = container.purchases,
                    onExit = { finish() },
                )
            }
        }
    }
}
