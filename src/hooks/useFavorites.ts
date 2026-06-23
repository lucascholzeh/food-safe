/**
 * Hooks de favoritos: SQLite (offline-first) + React Query + auth store.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { favoritesRepository } from '@/database/repositories/favorites.repository';
import { UserProfile } from '@/models/UserProfile';
import { useAuthStore } from '@/store/auth.store';
import { queryKeys } from '@/services/queryClient';

/** Lista os IDs de estabelecimentos favoritados do usuário atual. */
export function useFavoriteIds() {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: queryKeys.user.favorites(userId ?? 'anon'),
    queryFn: () => (userId ? favoritesRepository.findAll(userId) : Promise.resolve([])),
    enabled: !!userId,
    staleTime: 0,
  });
}

/**
 * Mutation que alterna favorito (com feedback tátil).
 * Atualiza a lista de IDs em cache e o usuário em memória.
 */
export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  return useMutation({
    mutationFn: async (establishmentId: string): Promise<boolean> => {
      if (!user) throw new Error('Usuário não autenticado');
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const nowFavorited = await favoritesRepository.toggle(establishmentId, user.id);
      // Recria o modelo a partir do DTO (nova referência) para que o Zustand
      // dispare re-render — mutar a mesma instância não notifica os assinantes.
      const next = new UserProfile(user.toDTO());
      next.toggleFavorite(establishmentId);
      setUser(next);
      return nowFavorited;
    },
    onSuccess: () => {
      if (user) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.user.favorites(user.id),
        });
      }
    },
  });
}
