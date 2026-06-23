/**
 * Hooks de avaliações via React Query.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { reviewService } from '@/services/review.service';
import { queryKeys } from '@/services/queryClient';
import type { ReviewPayload } from '@/types/user.types';

/** Lista avaliações de um estabelecimento. */
export function useReviews(establishmentId: string) {
  return useQuery({
    queryKey: queryKeys.establishments.reviews(establishmentId),
    queryFn: () => reviewService.getReviewsByEstablishment(establishmentId),
    enabled: !!establishmentId,
  });
}

/** Mutation de submissão de avaliação (com feedback tátil de sucesso). */
export function useSubmitReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ReviewPayload) => reviewService.submitReview(payload),
    onSuccess: (_review, variables) => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.establishments.reviews(variables.establishmentId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.establishments.detail(variables.establishmentId),
      });
    },
  });
}
