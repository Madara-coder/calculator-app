import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';

const MAX_HISTORY = 500;

export function addHistoryEntry({ expression, result, mode = 'standard' }) {
  const db = getDb();
  const id = uuidv4();
  const created_at = Date.now();

  db.prepare(
    'INSERT INTO history (id, expression, result, mode, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, expression, result, mode, created_at);

  // Prune oldest entries beyond the cap.
  db.prepare(`
    DELETE FROM history WHERE id IN (
      SELECT id FROM history ORDER BY created_at DESC LIMIT -1 OFFSET ?
    )
  `).run(MAX_HISTORY);

  return { id, expression, result, mode, createdAt: created_at };
}

export function getHistory({ limit = 50, offset = 0, mode } = {}) {
  const db = getDb();
  if (mode) {
    return db.prepare(
      'SELECT * FROM history WHERE mode = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
    ).all(mode, limit, offset);
  }
  return db.prepare(
    'SELECT * FROM history ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(limit, offset);
}

export function deleteHistoryEntry(id) {
  const db = getDb();
  const info = db.prepare('DELETE FROM history WHERE id = ?').run(id);
  return info.changes > 0;
}

export function clearHistory() {
  const db = getDb();
  db.prepare('DELETE FROM history').run();
}
