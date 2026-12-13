package com.voicemacro.app.data

import com.voicemacro.app.model.UserData

/**
 * Where meals, staples, goals and the onboarding flag live. Features never talk to storage or
 * Supabase directly: they go through this interface, so a Supabase-backed store (synced to the
 * signed-in account) can replace [DeviceUserDataStore] without touching the UI.
 */
interface UserDataStore {
    suspend fun load(): UserData
    suspend fun save(data: UserData)
}
