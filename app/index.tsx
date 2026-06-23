import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { preferences } from '@/services/storage.service';
import { useAuth } from '@/hooks/useAuth';

/**
 * Rota de entrada: decide entre onboarding, auth ou as tabs.
 */
export default function Index() {
  const { isAuthenticated, isHydrating } = useAuth();
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    void preferences.isOnboardingCompleted().then(setOnboarded);
  }, []);

  if (onboarded === null || isHydrating) {
    return <LoadingSpinner message="Carregando…" />;
  }

  if (!onboarded) return <Redirect href="/onboarding" />;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  return <Redirect href="/(tabs)" />;
}
