# VoiceMacro (native Android: Kotlin + Jetpack Compose)

Package `com.voicemacro.app`. Open this folder in Android Studio (File > Open > `android-kotlin`).

- AGP 9.5.3 (built-in Kotlin), Kotlin/Compose compiler 2.4.21, Compose BOM 2026.11.01, compileSdk 37.1, minSdk 26.
- Runs fully offline with mock data until you set public keys in `local.properties` (see `local.properties.example`).
- AI keys never go in the app. They live only in Supabase Edge Function secrets (`supabase/functions/parse-meal`).

Layout: `MainActivity.kt`, `AppContainer.kt`, `model/`, `domain/`, `data/` (device JSON store), `voice/`
(MediaRecorder + mock/Supabase parsers), `purchases/` (mock paywall), `ui/` (theme, components, screens).
