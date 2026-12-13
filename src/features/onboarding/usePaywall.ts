import { useCallback, useEffect, useState } from 'react';

import { purchases } from '@/services/purchases';
import type { PaywallPlan, PlanId } from '@/types/purchases';

type PaywallStatus = 'loading' | 'ready' | 'purchasing' | 'restoring' | 'error';

interface UsePaywallOptions {
  onUnlocked: () => void;
}

export function usePaywall({ onUnlocked }: UsePaywallOptions) {
  const [plans, setPlans] = useState<PaywallPlan[]>([]);
  const [selectedId, setSelectedId] = useState<PlanId>('annual');
  const [status, setStatus] = useState<PaywallStatus>('loading');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    purchases
      .getPlans()
      .then((loaded) => {
        if (!active) return;
        setPlans(loaded);
        setStatus('ready');
      })
      .catch(() => {
        if (!active) return;
        setStatus('error');
        setMessage('Could not load plans. Check your connection and try again.');
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedPlan = plans.find((plan) => plan.id === selectedId) ?? null;

  const startTrial = useCallback(async () => {
    setStatus('purchasing');
    setMessage(null);
    try {
      const outcome = await purchases.purchase(selectedId);
      if (outcome === 'purchased') {
        onUnlocked();
        return;
      }
      setStatus('ready');
    } catch {
      setStatus('ready');
      setMessage('The purchase did not go through. You have not been charged.');
    }
  }, [onUnlocked, selectedId]);

  const restore = useCallback(async () => {
    setStatus('restoring');
    setMessage(null);
    try {
      if (await purchases.restore()) {
        onUnlocked();
        return;
      }
      setMessage('No active subscription found for this account.');
    } catch {
      setMessage('Could not restore purchases. Try again in a moment.');
    }
    setStatus('ready');
  }, [onUnlocked]);

  return {
    plans,
    selectedId,
    selectedPlan,
    setSelectedId,
    status,
    message,
    isMock: purchases.isMock,
    startTrial,
    restore,
  };
}
