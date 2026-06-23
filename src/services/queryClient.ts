/**
 * Instância compartilhada do React Query + chaves de query tipadas.
 */
import { QueryClient } from '@tanstack/react-query';
import type { DietaryOption, GeoLocation } from '@/types/establishment.types';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 min
      gcTime: 10 * 60 * 1000, // 10 min
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

/** Factory central de query keys (evita strings mágicas espalhadas). */
export const queryKeys = {
  establishments: {
    all: ['establishments'] as const,
    nearby: (location: GeoLocation, filters: DietaryOption[], search: string) =>
      ['establishments', 'nearby', location, filters, search] as const,
    detail: (id: string) => ['establishments', 'detail', id] as const,
    reviews: (id: string) => ['establishments', id, 'reviews'] as const,
  },
  user: {
    me: ['user', 'me'] as const,
    favorites: (userId: string) => ['user', userId, 'favorites'] as const,
  },
} as const;
