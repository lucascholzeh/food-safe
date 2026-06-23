/**
 * Definição do schema SQLite local (DDL) e tipos das linhas.
 *
 * Persistência offline-first: favoritos, cache de estabelecimentos e
 * avaliações pendentes de sincronização.
 */

/** Versão atual do schema (incrementar a cada migração). */
export const SCHEMA_VERSION = 1;

/** DDL executado na criação / migração inicial. */
export const CREATE_TABLES_SQL = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS favorites (
  id TEXT PRIMARY KEY NOT NULL,
  establishment_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE(establishment_id, user_id)
);

CREATE TABLE IF NOT EXISTS establishments_cache (
  id TEXT PRIMARY KEY NOT NULL,
  data TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  cached_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS pending_reviews (
  id TEXT PRIMARY KEY NOT NULL,
  establishment_id TEXT NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT,
  created_at INTEGER NOT NULL,
  synced INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_pending_reviews_synced ON pending_reviews(synced);
`;

// --- Tipos das linhas (mapeiam colunas SQLite) -----------------------------

export interface FavoriteRow {
  id: string;
  establishment_id: string;
  user_id: string;
  created_at: number;
}

export interface EstablishmentCacheRow {
  id: string;
  data: string;
  latitude: number;
  longitude: number;
  cached_at: number;
}

export interface PendingReviewRow {
  id: string;
  establishment_id: string;
  rating: number;
  comment: string | null;
  created_at: number;
  synced: number;
}
