import { Router } from 'express';
import { evaluate, graph, baseConvert } from '../controllers/calculatorController.js';
import { validateExpression } from '../middleware/validator.js';

export const calculatorRoutes = Router();

// POST /api/calculator/evaluate  — evaluate a math expression
calculatorRoutes.post('/evaluate', validateExpression, evaluate);

// POST /api/calculator/graph  — get y values for plotting
calculatorRoutes.post('/graph', validateExpression, graph);

// POST /api/calculator/convert  — convert number between bases
calculatorRoutes.post('/convert', baseConvert);
