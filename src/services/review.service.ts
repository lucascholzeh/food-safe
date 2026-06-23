/**
 * Serviço REST de avaliações (com a classe ReviewService da especificação).
 *
 * Inclui suporte offline: se o POST falhar, a avaliação é enfileirada no
 * repositório de pendências para sincronização posterior.
 */
import { pendingReviewsRepository } from '@/database/repositories/pending-reviews.repository';
import { Review } from '@/models/Review';
import type { ApiResponse } from '@/types/api.types';
import type { ReviewDTO, ReviewPayload } from '@/types/user.types';
import { api } from './api';

export class ReviewService {
  /** POST /establishments/:id/reviews — envia avaliação (com fallback offline). */
  async submitReview(payload: ReviewPayload): Promise<Review> {
    try {
      const { data } = await api.post<ApiResponse<ReviewDTO>>(
        `/establishments/${payload.establishmentId}/reviews`,
        { rating: payload.rating, comment: payload.comment },
      );
      return new Review(data.data);
    } catch (error) {
      // Offline / falha de rede: enfileira para sync posterior e devolve otimista.
      await pendingReviewsRepository.enqueue(payload);
      throw error;
    }
  }

  /** GET /establishments/:id/reviews — lista avaliações. */
  async getReviewsByEstablishment(id: string): Promise<Review[]> {
    const { data } = await api.get<ApiResponse<ReviewDTO[]>>(
      `/establishments/${id}/reviews`,
    );
    return data.data.map((dto) => new Review(dto));
  }

  /** Calcula a média de notas de uma lista de avaliações. */
  calculateAverageRating(reviews: Review[]): number {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }
}

export const reviewService = new ReviewService();
