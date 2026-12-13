package com.voicemacro.app.purchases

import com.voicemacro.app.config.AppConfig
import com.voicemacro.app.model.PaywallPlan
import com.voicemacro.app.model.PlanId
import com.voicemacro.app.model.PurchaseOutcome
import kotlinx.coroutines.delay

/**
 * Subscriptions. The real implementation wraps the RevenueCat Android SDK and is swapped in once
 * `voicemacro.revenueCatKey` is set. Until then the mock unlocks the app with no charge.
 */
interface PurchasesService {
    val isMock: Boolean
    suspend fun getPlans(): List<PaywallPlan>
    suspend fun purchase(planId: PlanId): PurchaseOutcome
    /** True when an active "pro" entitlement was restored. */
    suspend fun restore(): Boolean
}

private const val TRIAL_DAYS = 7

val MOCK_PLANS: List<PaywallPlan> = listOf(
    PaywallPlan(
        id = PlanId.Annual,
        title = "Yearly",
        priceLabel = "$59.99",
        periodLabel = "per year",
        monthlyEquivalentLabel = "$5.00 / month",
        badge = "Save 50%",
        freeTrialDays = TRIAL_DAYS,
    ),
    PaywallPlan(
        id = PlanId.Monthly,
        title = "Monthly",
        priceLabel = "$9.99",
        periodLabel = "per month",
        monthlyEquivalentLabel = null,
        badge = null,
        freeTrialDays = TRIAL_DAYS,
    ),
)

class MockPurchasesService : PurchasesService {
    private var entitled = false
    override val isMock = true

    override suspend fun getPlans(): List<PaywallPlan> {
        delay(200)
        return MOCK_PLANS
    }

    override suspend fun purchase(planId: PlanId): PurchaseOutcome {
        delay(700)
        entitled = true
        return PurchaseOutcome.Purchased
    }

    override suspend fun restore(): Boolean {
        delay(700)
        return entitled
    }
}

/** Placeholder until RevenueCat is set up (build step 5). */
class RevenueCatPurchasesService : PurchasesService {
    override val isMock = false
    override suspend fun getPlans(): List<PaywallPlan> = notReady()
    override suspend fun purchase(planId: PlanId): PurchaseOutcome = notReady()
    override suspend fun restore(): Boolean = notReady()

    private fun notReady(): Nothing = throw IllegalStateException("RevenueCat is not set up yet")
}

fun createPurchasesService(config: AppConfig): PurchasesService =
    if (config.revenueCatKey == null) MockPurchasesService() else RevenueCatPurchasesService()
