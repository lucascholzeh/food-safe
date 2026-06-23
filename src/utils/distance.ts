/**
 * Cálculo de distância geográfica (fórmula de Haversine).
 */
import type { GeoLocation } from '@/types/establishment.types';

const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/**
 * Calcula a distância em quilômetros entre duas coordenadas usando Haversine.
 *
 * @param from coordenada de origem
 * @param to coordenada de destino
 * @returns distância em km (sempre >= 0)
 */
export function haversineDistance(from: GeoLocation, to: GeoLocation): number {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLng = toRadians(to.longitude - from.longitude);

  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  const c = 2 * Math.asin(Math.min(1, Math.sqrt(a)));

  return EARTH_RADIUS_KM * c;
}
