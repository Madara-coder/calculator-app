# CalcPro — Advanced Calculator Application

A full-stack, feature-rich calculator built with **React + TypeScript** on the frontend and **Node.js + Express** on the backend. Goes far beyond basic arithmetic — supports scientific functions, programmer base conversions, function graphing, persistent history, dark/light mode, and full keyboard support.

---

## Features

### Calculator Modes
| Mode | Capabilities |
|---|---|
| **Standard** | Arithmetic, parentheses, modulo, percentage |
| **Scientific** | Trigonometry (sin/cos/tan + inverses), logarithms (log/ln), exponents, roots, factorial, π, e, abs |
| **Programmer** | Decimal / Hex / Octal / Binary input; bitwise AND, OR, XOR, NOT, left/right shift; one-click base conversion |
| **Graphing** | Plot any f(x) expression over a configurable x-range; 10 preset functions; interactive Recharts graph with crosshair tooltip |

### Other Highlights
- **Persistent history** — every calculation saved to SQLite; click any entry to reload it into the input
- **Dark / Light mode** — toggled in the header, preference persisted across sessions
- **Keyboard support** — digits, operators, `Enter` to calculate, `Backspace` to delete, `Escape` to clear
- **Secure evaluation** — uses the `mathjs` AST parser; `eval()` is never called; input is whitelist-validated before reaching the service
- **Rate limiting** — 120 requests / minute per IP on all API routes
- **Graceful error messages** — division by zero, syntax errors, unknown functions all surface as readable text

---

## Tech Stack

### Frontend (`client/`)
| Tool | Purpose |
|---|---|
| React 19 + TypeScript | UI framework |
| Vite 8 | Dev server & bundler |
| Tailwind CSS v4 | Utility-first styling |
| Zustand | Global state (persists mode, base, theme) |
| Recharts | Graphing panel (lazy-loaded) |
| Lucide React | Icons |
| Axios | HTTP client |

### Backend (`server/`)
| Tool | Purpose |
|---|---|
| Node.js + Express 5 | HTTP server |
| mathjs | Safe AST-based math evaluation |
| better-sqlite3 | SQLite persistence for history |
| helmet | Security headers |
| cors | Cross-origin policy |
| express-rate-limit | Per-IP rate limiting |
| express-validator | Input whitelist validation |
| uuid | Unique IDs for history entries |

---

## Project Structure

```
calculator-app/
├── package.json              ← Root: concurrently dev script
│
├── client/                   ← React + TypeScript frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Calculator/   ← Display, Keypad, ScientificKeypad,
│   │   │   │                    ProgrammerKeypad, GraphingPanel
│   │   │   ├── History/      ← HistoryPanel
│   │   │   └── Layout/       ← Header (mode tabs + controls)
│   │   ├── services/api.ts   ← Axios wrappers for all API endpoints
│   │   ├── store/            ← Zustand store (all calculator state)
│   │   └── types/index.ts    ← Shared TypeScript interfaces
│   ├── vite.config.ts        ← Vite config + /api proxy to :3001
│   └── package.json
│
└── server/                   ← Node.js + Express backend
    ├── server.js             ← Entry point (starts DB then HTTP server)
    ├── src/
    │   ├── app.js            ← Express app, middleware, route wiring
    │   ├── middleware/
    │   │   ├── errorHandler.js   ← Global error handler + AppError class
    │   │   └── validator.js      ← Input whitelist regex via express-validator
    │   ├── services/
    │   │   ├── calculatorService.js  ← mathjs eval, graphing, base conversion
    │   │   └── historyService.js     ← SQLite CRUD (capped at 500 entries)
    │   ├── controllers/          ← Request/response handling
    │   ├── routes/               ← /api/calculator, /api/history
    │   └── db/database.js        ← SQLite init (WAL mode)
    └── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js** v18 or later
- **npm** v9 or later

### 1. Clone & install dependencies

```bash
git clone <your-repo-url>
cd calculator-app

# Install root dev tools (concurrently)
npm install

# Install server dependencies
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

### 2. Configure environment (optional)

The server works out of the box with defaults. To customise, create `server/.env`:

```env
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Run in development mode

From the **project root**:

```bash
npm run dev
```

This starts both servers concurrently:
- **Backend** → `http://localhost:3001`
- **Frontend** → `http://localhost:5173`

The Vite dev server proxies all `/api` requests to the backend, so no CORS issues during development.

### 4. Run servers individually

```bash
# Backend only (with hot-reload via nodemon)
cd server && npm run dev

# Frontend only
cd client && npx vite
```

### 5. Production build

```bash
# Build the React client
cd client && npx vite build
# Output: client/dist/
```

---

## API Reference

### `POST /api/calculator/evaluate`
Evaluate a mathematical expression.

```json
// Request
{ "expression": "sin(pi / 4) * sqrt(2)", "mode": "scientific" }

// Response
{ "expression": "sin(pi / 4) * sqrt(2)", "result": "1", "type": "numeric" }
```

### `POST /api/calculator/graph`
Get (x, y) data points for plotting a function of x.

```json
// Request
{ "expression": "x^2", "xMin": -5, "xMax": 5, "steps": 200 }

// Response
{ "expression": "x^2", "points": [{ "x": -5, "y": 25 }, ...] }
```

### `POST /api/calculator/convert`
Convert a number between bases (DEC, HEX, OCT, BIN).

```json
// Request
{ "value": "255", "fromBase": "DEC", "toBase": "HEX" }

// Response
{ "value": "255", "fromBase": "DEC", "toBase": "HEX", "result": "FF" }
```

### `GET /api/history?limit=50&offset=0&mode=scientific`
Retrieve paginated calculation history.

### `DELETE /api/history/:id`
Delete a single history entry.

### `DELETE /api/history`
Clear all history.

---

## Security Notes

- **No `eval()`** — all expressions are parsed by the mathjs AST engine. The `import` and `createUnit` mathjs internals are blocked at startup to prevent runtime injection.
- **Input validation** — a whitelist regex (`/^[0-9+\-*/.^%(),! a-zA-Z_\s]+$/`) rejects any expression containing shell metacharacters, quotes, or brackets before it ever reaches the math engine.
- **Rate limiting** — 120 requests per minute per IP across all `/api` routes.
- **Helmet** — sets `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, and other security headers automatically.
- **Body size cap** — JSON request bodies are limited to 10 KB.

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `0`–`9`, `+`, `-`, `*`, `/`, `.`, `%`, `(`, `)` | Append to expression |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete last character |
| `Escape` | Clear all |
