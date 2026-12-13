package com.voicemacro.app.config

import com.voicemacro.app.BuildConfig

/**
 * Public client configuration, read from BuildConfig (filled from local.properties).
 * The app only ever knows these three public values. AI keys never reach the client.
 */
data class AppConfig(
    val supabaseUrl: String?,
    val supabaseAnonKey: String?,
    val revenueCatKey: String?,
) {
    /** True while Supabase is not configured: the app runs fully offline with mock data. */
    val isMockMode: Boolean get() = supabaseUrl == null || supabaseAnonKey == null

    companion object {
        fun fromBuildConfig(): AppConfig = AppConfig(
            supabaseUrl = BuildConfig.SUPABASE_URL.ifBlank { null },
            supabaseAnonKey = BuildConfig.SUPABASE_ANON_KEY.ifBlank { null },
            revenueCatKey = BuildConfig.REVENUECAT_KEY.ifBlank { null },
        )
    }
}
