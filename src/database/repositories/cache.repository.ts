/**
 * Repositório (DAO) de cache de estabelecimentos próximos (offline-first).
 *
 * Guarda o DTO serializado em JSON + coordenadas para reidratar a lista/mapa
 * quando offline ou enquanto a rede responde.
 */
import type { SQLiteDatabase } from 'expo-sqlite';
import type { EstablishmentDTO } from '@/types/establishment.types';
import { getDatabase } from '../migrations';
import type { EstablishmentCacheRow } from '../schema';

/** TTL padrão do cache: 30 minutos. */
const DEFAULT_TTL_MS = 30 * 60 * 1000;

export class CacheRepository {
  private get db(): SQLiteDatabase {
    return getDatabase();
  }

  /** Insere/atualiza um lote de estabelecimentos no cache. */
  async upsertMany(establishments: EstablishmentDTO[]): Promise<void> {
    if (establishments.length === 0) return;
    const now = Date.now();
    await this.db.withTransactionAsync(async () => {
      for (const est of establishments) {
        await this.db.runAsync(
          `INSERT OR REPLACE INTO establishments_cache
             (id, data, latitude, longitude, cached_at)
           VALUES (?, ?, ?, ?, ?)`,
          est.id,
          JSON.stringify(est),
          est.latitude,
          est.longitude,
          now,
        );
      }
    });
  }

  /** Recupera todos os DTOs em cache ainda válidos (dentro do TTL). */
  async getFresh(ttlMs: number = DEFAULT_TTL_MS): Promise<EstablishmentDTO[]> {
    const threshold = Date.now() - ttlMs;
    const rows = await this.db.getAllAsync<EstablishmentCacheRow>(
      `SELECT * FROM establishments_cache WHERE cached_at >= ? ORDER BY cached_at DESC`,
      threshold,
    );
    return rows.map((row) => JSON.parse(row.data) as EstablishmentDTO);
  }

  /** Recupera um estabelecimento específico do cache (ignora TTL). */
  async getById(id: string): Promise<EstablishmentDTO | null> {
    const row = await this.db.getFirstAsync<EstablishmentCacheRow>(
      `SELECT * FROM establishments_cache WHERE id = ?`,
      id,
    );
    return row ? (JSON.parse(row.data) as EstablishmentDTO) : null;
  }

  /** Remove entradas mais antigas que o TTL. */
  async pruneStale(ttlMs: number = DEFAULT_TTL_MS): Promise<void> {
    const threshold = Date.now() - ttlMs;
    await this.db.runAsync(
      `DELETE FROM establishments_cache WHERE cached_at < ?`,
      threshold,
    );
  }

  /** Limpa todo o cache. */
  async clear(): Promise<void> {
    await this.db.runAsync(`DELETE FROM establishments_cache`);
  }
}

export const cacheRepository = new CacheRepository();
