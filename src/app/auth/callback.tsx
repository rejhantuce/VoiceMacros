import { Redirect } from 'expo-router';

/**
 * Google/Apple sign-in returns to voicemacros://auth/callback. The sign-in code is read by
 * the auth service, so this route only exists to send the app back home on Android.
 */
export default function AuthCallbackScreen() {
  return <Redirect href="/" />;
}
