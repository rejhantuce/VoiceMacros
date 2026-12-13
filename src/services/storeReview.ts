import * as StoreReview from 'expo-store-review';

/**
 * Shows the native App Store / Play Store rating sheet when the platform allows it.
 * The OS decides whether the sheet actually appears, so callers never depend on the result.
 */
export async function requestAppRating(): Promise<void> {
  try {
    if (await StoreReview.hasAction()) {
      await StoreReview.requestReview();
    }
  } catch {
    // Rating is optional; never block onboarding on it.
  }
}
