// lib/db.ts
import * as SQLite from 'expo-sqlite';
import { MIGRATIONS } from './schema';

let _db: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) throw new Error('DB not initialised — call initDb() first');
  return _db;
}

export async function initDb(): Promise<void> {
  if (_db) return;
  _db = await SQLite.openDatabaseAsync('closet.db');
  await _db.execAsync('PRAGMA journal_mode = WAL;');
  await _db.execAsync('PRAGMA foreign_keys = ON;');
  for (const sql of MIGRATIONS) {
    await _db.execAsync(sql);
  }
}
