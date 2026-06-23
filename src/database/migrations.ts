/**
 * Inicialização e versionamento do banco SQLite.
 *
 * Usa `PRAGMA user_version` para controlar migrações idempotentes. O banco é
 * aberto uma única vez (singleton) e reutilizado por todos os repositórios.
 */
import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL, SCHEMA_VERSION } from './schema';

const DATABASE_NAME = 'foodsafe.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/** Migração: de uma versão para a próxima. Adicione casos conforme evoluir. */
async function migrate(db: SQLite.SQLiteDatabase, fromVersion: number): Promise<void> {
  // v0 -> v1: criação inicial das tabelas.
  if (fromVersion < 1) {
    await db.execAsync(CREATE_TABLES_SQL);
  }
  // Futuras migrações: if (fromVersion < 2) { await db.execAsync(...) }
}

/**
 * Abre (uma única vez) e migra o banco. Chame no boot do app.
 * @returns instância do banco pronta para uso
 */
export async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

    const result = await db.getFirstAsync<{ user_version: number }>(
      'PRAGMA user_version',
    );
    const currentVersion = result?.user_version ?? 0;

    if (currentVersion < SCHEMA_VERSION) {
      await migrate(db, currentVersion);
      await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
    }

    dbInstance = db;
    return db;
  })();

  return initPromise;
}

/**
 * Retorna a instância já inicializada do banco.
 * @throws se `initDatabase()` ainda não foi chamado.
 */
export function getDatabase(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    throw new Error('Banco não inicializado. Chame initDatabase() no boot do app.');
  }
  return dbInstance;
}
