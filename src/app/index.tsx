import { Redirect } from 'expo-router';

import { useApp } from '@/context/app-context';

export default function Index() {
  const { onboardingDone } = useApp();
  if (!onboardingDone) {
    return <Redirect href="/onboarding" />;
  }
  return <Redirect href="/(tabs)" />;
}
