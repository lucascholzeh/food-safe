/**
 * Inicialização do app: fontes, banco SQLite e reidratação de sessão.
 * Retorna `ready` quando tudo está pronto para esconder a splash.
 */
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import {
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import { initDatabase } from '@/database/migrations';
import { useAuthStore } from '@/store/auth.store';

export function useAppBootstrap(): { ready: boolean; error: Error | null } {
  const [dbReady, setDbReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const hydrate = useAuthStore((s) => s.hydrate);

  const [fontsLoaded, fontError] = useFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    (async () => {
      try {
        await initDatabase();
        await hydrate();
        setDbReady(true);
      } catch (e) {
        setError(e instanceof Error ? e : new Error('Falha na inicialização'));
      }
    })();
  }, [hydrate]);

  return {
    ready: (fontsLoaded || !!fontError) && dbReady,
    error: error ?? (fontError ? new Error('Falha ao carregar fontes') : null),
  };
}
