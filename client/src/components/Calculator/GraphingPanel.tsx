import { useState, useCallback } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, AlertCircle } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import type { GraphPoint } from '../../types';

const PRESET_FUNCTIONS = [
  'sin(x)', 'cos(x)', 'tan(x)', 'x^2', 'x^3', 'sqrt(x)',
  'log(x)', 'abs(x)', '1/x', 'exp(x)',
];

export function GraphingPanel() {
  const [expression, setExpression] = useState('sin(x)');
  const [xMin, setXMin] = useState(-10);
  const [xMax, setXMax] = useState(10);
  const [points, setPoints] = useState<GraphPoint[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const plot = useCallback(async () => {
    if (!expression.trim()) return;
    setError('');
    setLoading(true);
    try {
      const data = await api.graph(expression, xMin, xMax, 400);
      setPoints(data.points);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [expression, xMin, xMax]);

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="bg-slate-800 dark:bg-slate-900 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp size={16} className="text-violet-400 shrink-0" />
          <label htmlFor="graph-expr" className="text-sm text-slate-300 shrink-0">
            f(x) =
          </label>
          <input
            id="graph-expr"
            type="text"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && plot()}
            placeholder="e.g. sin(x)"
            aria-label="Function to plot"
            className="flex-1 bg-slate-700 text-white rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex gap-3 items-center text-sm text-slate-300">
          <label className="flex items-center gap-1.5">
            x min:
            <input
              type="number"
              value={xMin}
              onChange={(e) => setXMin(Number(e.target.value))}
              aria-label="X minimum"
              className="w-20 bg-slate-700 text-white rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </label>
          <label className="flex items-center gap-1.5">
            x max:
            <input
              type="number"
              value={xMax}
              onChange={(e) => setXMax(Number(e.target.value))}
              aria-label="X maximum"
              className="w-20 bg-slate-700 text-white rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </label>
          <button
            onClick={plot}
            disabled={loading}
            aria-label="Plot function"
            className="ml-auto bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors"
          >
            {loading ? 'Plotting…' : 'Plot'}
          </button>
        </div>

        {/* Preset functions */}
        <div className="flex flex-wrap gap-1.5">
          {PRESET_FUNCTIONS.map((fn) => (
            <button
              key={fn}
              onClick={() => { setExpression(fn); }}
              aria-label={`Use function ${fn}`}
              className="text-xs bg-slate-700 hover:bg-slate-600 text-violet-300 px-2 py-0.5 rounded-md font-mono transition-colors"
            >
              {fn}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-lg px-3 py-2">
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      {/* Chart */}
      {points.length > 0 && (
        <div className="bg-slate-800 dark:bg-slate-900 rounded-xl p-4">
          <p className="text-xs text-slate-400 mb-3 font-mono">y = {expression}</p>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart
              data={points.filter((p) => p.y !== null)}
              margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="x"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(v) => Number(v).toFixed(1)}
                type="number"
                domain={[xMin, xMax]}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(v) => Number(v).toFixed(1)}
                type="number"
                domain={['auto', 'auto']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                  color: '#f1f5f9',
                  fontSize: 12,
                  fontFamily: 'monospace',
                }}
                formatter={(v: number) => [v.toFixed(6), 'y']}
                labelFormatter={(l: number) => `x = ${Number(l).toFixed(4)}`}
              />
              <ReferenceLine x={0} stroke="#64748b" strokeWidth={1} />
              <ReferenceLine y={0} stroke="#64748b" strokeWidth={1} />
              <Line
                type="monotone"
                dataKey="y"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {points.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center h-48 text-slate-500 gap-2">
          <TrendingUp size={40} className="opacity-20" />
          <p className="text-sm">Enter a function and press Plot</p>
        </div>
      )}
    </div>
  );
}
