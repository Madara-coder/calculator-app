import { Calculator, History, Sun, Moon } from 'lucide-react';
import { useCalcStore } from '../../store/calculatorStore';
import type { CalcMode } from '../../types';

const MODES: { key: CalcMode; label: string }[] = [
  { key: 'standard', label: 'Standard' },
  { key: 'scientific', label: 'Scientific' },
  { key: 'programmer', label: 'Programmer' },
  { key: 'graphing', label: 'Graphing' },
];

export function Header() {
  const { mode, setMode, isDark, toggleTheme, toggleHistory, isHistoryOpen } = useCalcStore();

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-slate-900 dark:bg-slate-950 border-b border-slate-700">
      {/* Logo */}
      <div className="flex items-center gap-2 text-violet-400">
        <Calculator size={22} />
        <span className="font-bold text-white text-lg tracking-tight">CalcPro</span>
      </div>

      {/* Mode tabs */}
      <nav aria-label="Calculator modes" className="flex gap-1">
        {MODES.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            aria-current={mode === key ? 'page' : undefined}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              mode === key
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleHistory}
          aria-label={isHistoryOpen ? 'Close history' : 'Open history'}
          aria-pressed={isHistoryOpen}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <History size={18} />
        </button>
        <button
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
