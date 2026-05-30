import {
  getHistory,
  deleteHistoryEntry,
  clearHistory,
} from '../services/historyService.js';

export function listHistory(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const offset = parseInt(req.query.offset) || 0;
    const mode = req.query.mode || undefined;

    const entries = getHistory({ limit, offset, mode });
    res.json({ entries });
  } catch (err) {
    next(err);
  }
}

export function removeEntry(req, res, next) {
  try {
    const deleted = deleteHistoryEntry(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Entry not found' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export function clearAll(req, res, next) {
  try {
    clearHistory();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
