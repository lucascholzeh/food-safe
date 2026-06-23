/**
 * Repositório (DAO) de favoritos — persistência offline-first em SQLite.
 */
import type { SQLiteDatabase } from 'expo-sqlite';
import { getDatabase } from '../migrations';
import type { FavoriteRow } from '../schema';

export class FavoritesRepository {
  private get db(): SQLiteDatabase {
    return getDatabase();
  }

  /** Gera um ID determinístico por (estabelecimento, usuário). */
  private buildId(establishmentId: string, userId: string): string {
    return `${userId}:${establishmentId}`;
  }

  /** Adiciona um favorito (idempotente via UNIQUE + INSERT OR IGNORE). */
  async add(establishmentId: string, userId: string): Promise<void> {
    await this.db.runAsync(
      `INSERT OR IGNORE INTO favorites (id, establishment_id, user_id, created_at)
       VALUES (?, ?, ?, ?)`,
      this.buildId(establishmentId, userId),
      establishmentId,
      userId,
      Date.now(),
    );
  }

  /** Remove um favorito. */
  async remove(establishmentId: string, userId: string): Promise<void> {
    await this.db.runAsync(
      `DELETE FROM favorites WHERE establishment_id = ? AND user_id = ?`,
      establishmentId,
      userId,
    );
  }

  /** Alterna o favorito e retorna o novo estado (true = favoritado). */
  async toggle(establishmentId: string, userId: string): Promise<boolean> {
    const exists = await this.isFavorited(establishmentId, userId);
    if (exists) {
      await this.remove(establishmentId, userId);
      return false;
    }
    await this.add(establishmentId, userId);
    return true;
  }

  /** Lista os IDs de estabelecimentos favoritados pelo usuário (mais recentes primeiro). */
  async findAll(userId: string): Promise<string[]> {
    const rows = await this.db.getAllAsync<FavoriteRow>(
      `SELECT * FROM favorites WHERE user_id = ? ORDER BY created_at DESC`,
      userId,
    );
    return rows.map((row) => row.establishment_id);
  }

  /** Indica se um estabelecimento está favoritado. */
  async isFavorited(establishmentId: string, userId: string): Promise<boolean> {
    const row = await this.db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM favorites
       WHERE establishment_id = ? AND user_id = ?`,
      establishmentId,
      userId,
    );
    return (row?.count ?? 0) > 0;
  }
}

/** Instância compartilhada. */
export const favoritesRepository = new FavoritesRepository();
