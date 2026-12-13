package com.voicemacro.app.model

enum class PlanId { Monthly, Annual }

/** A subscription option shown on the paywall. */
data class PaywallPlan(
    val id: PlanId,
    val title: String,
    /** Store-formatted price, e.g. "$59.99". */
    val priceLabel: String,
    /** e.g. "per year". */
    val periodLabel: String,
    /** Optional per-month equivalent, e.g. "$5.00 / month". */
    val monthlyEquivalentLabel: String?,
    /** Optional highlight, e.g. "Save 50%". */
    val badge: String?,
    val freeTrialDays: Int,
)

enum class PurchaseOutcome { Purchased, Cancelled }
