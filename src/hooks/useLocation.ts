/**
 * Hook de geolocalização (expo-location) com permissão e fallback.
 *
 * Pede permissão, obtém a posição atual e cacheia a última localização em
 * AsyncStorage. Em caso de negação/erro, recai para a última conhecida ou para
 * a localização padrão (Av. Paulista).
 */
import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LOCATION, USE_FIXED_LOCATION } from '@/data/mock-establishments';
import { preferences } from '@/services/storage.service';
import type { GeoLocation } from '@/types/establishment.types';

export type LocationStatus = 'idle' | 'loading' | 'granted' | 'denied' | 'error';

interface UseLocationResult {
  location: GeoLocation;
  status: LocationStatus;
  /** true enquanto a permissão foi negada e estamos usando fallback. */
  isFallback: boolean;
  refresh: () => Promise<void>;
}

export function useLocation(): UseLocationResult {
  const [location, setLocation] = useState<GeoLocation>(DEFAULT_LOCATION);
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [isFallback, setIsFallback] = useState(true);

  const resolve = useCallback(async () => {
    // Modo dados mock: localização fixa em Criciúma, sem consultar o GPS.
    if (USE_FIXED_LOCATION) {
      setLocation(DEFAULT_LOCATION);
      setIsFallback(true);
      setStatus('granted');
      return;
    }

    setStatus('loading');
    try {
      const { status: perm } = await Location.requestForegroundPermissionsAsync();
      if (perm !== Location.PermissionStatus.GRANTED) {
        const last = await preferences.getLastLocation();
        setLocation(last ?? DEFAULT_LOCATION);
        setIsFallback(true);
        setStatus('denied');
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords: GeoLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setLocation(coords);
      setIsFallback(false);
      setStatus('granted');
      await preferences.saveLastLocation(coords);
    } catch {
      const last = await preferences.getLastLocation();
      setLocation(last ?? DEFAULT_LOCATION);
      setIsFallback(true);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void resolve();
  }, [resolve]);

  return { location, status, isFallback, refresh: resolve };
}
