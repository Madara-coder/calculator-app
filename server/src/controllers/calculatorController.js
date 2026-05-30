import { evaluateExpression, evaluateForGraph, convertBase } from '../services/calculatorService.js';
import { addHistoryEntry } from '../services/historyService.js';
import { AppError } from '../middleware/errorHandler.js';

export async function evaluate(req, res, next) {
  try {
    const { expression, mode = 'standard' } = req.body;
    const { result, type } = evaluateExpression(expression);

    // Persist to history (fire-and-forget style — never fail the response).
    try {
      addHistoryEntry({ expression, result, mode });
    } catch { /* non-critical */ }

    res.json({ expression, result, type });
  } catch (err) {
    next(err);
  }
}

export async function graph(req, res, next) {
  try {
    const { expression } = req.body;
    const xMin = Number(req.body.xMin ?? -10);
    const xMax = Number(req.body.xMax ?? 10);
    const steps = Math.min(Number(req.body.steps ?? 200), 1000);

    if (xMin >= xMax) throw new AppError('xMin must be less than xMax');

    const points = evaluateForGraph(expression, xMin, xMax, steps);
    res.json({ expression, points });
  } catch (err) {
    next(err);
  }
}

export async function baseConvert(req, res, next) {
  try {
    const { value, fromBase, toBase } = req.body;
    if (!value || !fromBase || !toBase) {
      throw new AppError('value, fromBase, and toBase are required');
    }
    const result = convertBase(value, fromBase, toBase);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
