package com.voicemacro.app

import android.content.Context
import com.voicemacro.app.config.AppConfig
import com.voicemacro.app.data.DeviceUserDataStore
import com.voicemacro.app.data.UserDataStore
import com.voicemacro.app.purchases.PurchasesService
import com.voicemacro.app.purchases.createPurchasesService
import com.voicemacro.app.voice.AudioRecorder
import com.voicemacro.app.voice.MealParser
import com.voicemacro.app.voice.createMealParser

/** Builds the app's services once. Mock implementations are used while config is empty. */
class AppContainer(context: Context) {
    val config: AppConfig = AppConfig.fromBuildConfig()
    val dataStore: UserDataStore = DeviceUserDataStore(context, seedWithSamples = config.isMockMode)
    val mealParser: MealParser = createMealParser(config)
    val purchases: PurchasesService = createPurchasesService(config)
    val audioRecorder: AudioRecorder = AudioRecorder(context)
}
