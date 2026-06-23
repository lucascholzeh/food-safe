/**
 * Repositório (DAO) de avaliações pendentes de sincronização (offline-first).
 *
 * Quando o usuário avalia offline, a review é gravada aqui com `synced = 0`
 * e enviada à API assim que possível, sendo então marcada como sincronizada.
 */
import type { SQLiteDatabase } from 'expo-sqlite';
import type { ReviewPayload } from '@/types/user.types';
import { getDatabase } from '../migrations';
import type { PendingReviewRow } from '../schema';

export class PendingReviewsRepository {
  private get db(): SQLiteDatabase {
    return getDatabase();
  }

  /** Enfileira uma avaliação para sincronização posterior. Retorna o ID local. */
  async enqueue(payload: ReviewPayload): Promise<string> {
    const id = `pr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await this.db.runAsync(
      `INSERT INTO pending_reviews
         (id, establishment_id, rating, comment, created_at, synced)
       VALUES (?, ?, ?, ?, ?, 0)`,
      id,
      payload.establishmentId,
      payload.rating,
      payload.comment ?? null,
      Date.now(),
    );
    return id;
  }

  /** Lista avaliações ainda não sincronizadas. */
  async findUnsynced(): Promise<PendingReviewRow[]> {
    return this.db.getAllAsync<PendingReviewRow>(
      `SELECT * FROM pending_reviews WHERE synced = 0 ORDER BY created_at ASC`,
    );
  }

  /** Marca uma avaliação como sincronizada. */
  async markSynced(id: string): Promise<void> {
    await this.db.runAsync(`UPDATE pending_reviews SET synced = 1 WHERE id = ?`, id);
  }

  /** Remove avaliações já sincronizadas. */
  async clearSynced(): Promise<void> {
    await this.db.runAsync(`DELETE FROM pending_reviews WHERE synced = 1`);
  }
}

export const pendingReviewsRepository = new PendingReviewsRepository();
