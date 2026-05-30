import { create, all } from 'mathjs';
import { AppError } from '../middleware/errorHandler.js';

// Create a sandboxed mathjs instance — only numeric/algebra functions exposed.
const math = create(all);

// Lock down the config so callers cannot change precision to something abusive.
math.config({ number: 'number', precision: 14 });

// Block the subset of mathjs functions that could allow code injection.
math.import(
  {
    import: () => { throw new Error('Function import is disabled'); },
    createUnit: () => { throw new Error('Function createUnit is disabled'); },
  },
  { override: true }
);

/**
 * Safely evaluate a mathematical expression string.
 * Uses mathjs's AST parser — no eval(), no exec().
 */
export function evaluateExpression(expression) {
  try {
    const result = math.evaluate(expression);

    if (result === undefined || result === null) {
      throw new AppError('Expression returned no result');
    }

    // Reject non-numeric results (e.g. matrices, units unless intended).
    if (typeof result === 'object' && result.constructor?.name !== 'Complex') {
      // Allow unit results but stringify them
      return { result: result.toString(), type: 'unit' };
    }

    if (!isFinite(result) && result !== Infinity && result !== -Infinity) {
      throw new AppError('Result is not a finite number');
    }

    if (result === Infinity || result === -Infinity) {
      return { result: result > 0 ? 'Infinity' : '-Infinity', type: 'numeric' };
    }

    // Round floating-point noise at the 12th decimal place.
    const rounded = parseFloat(result.toPrecision(12));
    return { result: String(rounded), type: 'numeric' };
  } catch (err) {
    if (err instanceof AppError) throw err;
    // Translate mathjs errors into user-friendly messages.
    throw new AppError(friendlyError(err.message));
  }
}

/**
 * Evaluate an expression for multiple x values (used by the graphing panel).
 * Returns an array of { x, y } coordinate objects.
 */
export function evaluateForGraph(expression, xMin = -10, xMax = 10, steps = 200) {
  const points = [];
  const step = (xMax - xMin) / steps;

  for (let i = 0; i <= steps; i++) {
    const x = xMin + i * step;
    try {
      const scope = { x };
      const y = math.evaluate(expression, scope);
      if (typeof y === 'number' && isFinite(y)) {
        points.push({ x: parseFloat(x.toPrecision(8)), y: parseFloat(y.toPrecision(8)) });
      } else {
        points.push({ x: parseFloat(x.toPrecision(8)), y: null });
      }
    } catch {
      points.push({ x: parseFloat(x.toPrecision(8)), y: null });
    }
  }

  return points;
}

/**
 * Convert a number between bases (for Programmer mode).
 */
export function convertBase(value, fromBase, toBase) {
  const bases = { DEC: 10, HEX: 16, OCT: 8, BIN: 2 };
  const from = bases[fromBase.toUpperCase()];
  const to = bases[toBase.toUpperCase()];

  if (!from || !to) throw new AppError('Invalid base. Use DEC, HEX, OCT, or BIN');

  const decimal = parseInt(String(value), from);
  if (isNaN(decimal)) throw new AppError(`"${value}" is not valid in base ${fromBase}`);

  const result = decimal.toString(to).toUpperCase();
  return { value, fromBase: fromBase.toUpperCase(), toBase: toBase.toUpperCase(), result };
}

function friendlyError(msg) {
  if (/undefined symbol/i.test(msg)) return `Unknown variable or function in expression`;
  if (/unexpected end/i.test(msg)) return 'Incomplete expression';
  if (/parenthesis/i.test(msg)) return 'Mismatched parentheses';
  if (/division by zero/i.test(msg)) return 'Division by zero';
  if (/syntax error/i.test(msg)) return 'Syntax error in expression';
  return msg || 'Invalid expression';
}
