import { body, validationResult } from 'express-validator';

// Allowed characters: digits, operators, parentheses, decimal points, spaces,
// and named functions/constants handled by mathjs.
const SAFE_EXPRESSION_RE = /^[0-9+\-*/.^%(),! a-zA-Z_\s]+$/;

export const validateExpression = [
  body('expression')
    .isString()
    .withMessage('expression must be a string')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('expression must be 1–500 characters')
    .matches(SAFE_EXPRESSION_RE)
    .withMessage('expression contains invalid characters'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: errors.array()[0].msg });
    }
    next();
  },
];
