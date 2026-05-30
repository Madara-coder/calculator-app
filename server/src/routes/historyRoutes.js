import { Router } from 'express';
import { listHistory, removeEntry, clearAll } from '../controllers/historyController.js';

export const historyRoutes = Router();

// GET  /api/history            — paginated history list
historyRoutes.get('/', listHistory);

// DELETE /api/history/:id      — remove one entry
historyRoutes.delete('/:id', removeEntry);

// DELETE /api/history          — wipe all history
historyRoutes.delete('/', clearAll);
