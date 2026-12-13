package com.voicemacro.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.voicemacro.app.model.PaywallPlan
import com.voicemacro.app.model.PlanId
import com.voicemacro.app.model.PurchaseOutcome
import com.voicemacro.app.purchases.PurchasesService
import com.voicemacro.app.ui.components.LinkButton
import com.voicemacro.app.ui.components.Pill
import com.voicemacro.app.ui.components.PlanOptionCard
import com.voicemacro.app.ui.components.PrimaryButton
import com.voicemacro.app.ui.components.TrialTimeline
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

private enum class PaywallStatus { Loading, Ready, Purchasing, Restoring }

@Composable
fun OnboardingPaywallScreen(purchases: PurchasesService, onUnlocked: () -> Unit) {
    val scope = rememberCoroutineScope()
    var status by remember { mutableStateOf(PaywallStatus.Loading) }
    var plans by remember { mutableStateOf<List<PaywallPlan>>(emptyList()) }
    var selectedId by remember { mutableStateOf(PlanId.Annual) }
    var message by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(purchases) {
        try {
            plans = purchases.getPlans()
            selectedId = plans.firstOrNull()?.id ?: PlanId.Annual
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            message = "Could not load plans. Check your connection and try again."
        }
        status = PaywallStatus.Ready
    }

    val selected = plans.firstOrNull { it.id == selectedId }
    val trialDays = selected?.freeTrialDays ?: 7
    val busy = status == PaywallStatus.Purchasing || status == PaywallStatus.Restoring

    Column(Modifier.fillMaxSize()) {
        Column(
            Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 24.dp),
        ) {
            Text("VOICEMACRO PRO", style = VmType.Eyebrow, color = VmColors.Protein)
            Spacer(Modifier.height(8.dp))
            Text("Try $trialDays days free", style = VmType.Title, color = VmColors.Ink)
            Spacer(Modifier.height(8.dp))
            Text(
                "Log every meal by voice and hit your protein goal without the busywork.",
                style = VmType.Body,
                color = VmColors.Muted,
            )
            if (purchases.isMock) {
                Spacer(Modifier.height(12.dp))
                Pill("Test mode: no real charge")
            }
            Spacer(Modifier.height(20.dp))
            TrialTimeline(trialDays = trialDays)
            Spacer(Modifier.height(20.dp))
            if (status == PaywallStatus.Loading) {
                CircularProgressIndicator(
                    color = VmColors.Brand600,
                    modifier = Modifier.align(Alignment.CenterHorizontally).padding(24.dp),
                )
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    plans.forEach { plan ->
                        PlanOptionCard(plan = plan, selected = plan.id == selectedId, onSelect = { selectedId = plan.id })
                    }
                }
            }
            message?.let {
                Spacer(Modifier.height(16.dp))
                Text(it, style = VmType.Small, color = VmColors.Accent700, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
            }
        }
        Column(Modifier.padding(horizontal = 24.dp, vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            PrimaryButton(
                label = "Start my free trial",
                loading = status == PaywallStatus.Purchasing,
                enabled = selected != null && !busy,
                onClick = {
                    val plan = selected ?: return@PrimaryButton
                    scope.launch {
                        status = PaywallStatus.Purchasing
                        message = null
                        try {
                            if (purchases.purchase(plan.id) == PurchaseOutcome.Purchased) onUnlocked()
                        } catch (e: CancellationException) {
                            throw e
                        } catch (e: Exception) {
                            message = e.message ?: "The purchase didn’t go through. Please try again."
                        }
                        status = PaywallStatus.Ready
                    }
                },
            )
            if (selected != null) {
                Spacer(Modifier.height(8.dp))
                Text(
                    "$trialDays days free, then ${selected.priceLabel} ${selected.periodLabel}. Cancel anytime.",
                    style = VmType.Caption,
                    color = VmColors.Muted,
                    textAlign = TextAlign.Center,
                )
            }
            LinkButton(
                label = "Restore purchases",
                enabled = !busy,
                onClick = {
                    scope.launch {
                        status = PaywallStatus.Restoring
                        message = null
                        try {
                            if (purchases.restore()) onUnlocked() else message = "No active subscription found."
                        } catch (e: CancellationException) {
                            throw e
                        } catch (e: Exception) {
                            message = e.message ?: "Could not restore purchases."
                        }
                        status = PaywallStatus.Ready
                    }
                },
            )
        }
    }
}
