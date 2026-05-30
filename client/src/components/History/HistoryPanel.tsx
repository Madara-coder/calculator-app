import { useEffect } from 'react';
import { Trash2, X, RotateCcw } from 'lucide-react';
import { useCalcStore } from '../../store/calculatorStore';
import type { HistoryEntry } from '../../types';

function HistoryItem({ entry, onLoad, onDelete }: {
  entry: HistoryEntry;
  onLoad: (e: HistoryEntry) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <li className="group flex items-start gap-2 py-2 border-b border-slate-700/50 last:border-0">
      <button
        onClick={() => onLoad(entry)}
        aria-label={`Load: ${entry.expression} = ${entry.result}`}
        className="flex-1 text-left hover:bg-slate-700/40 rounded-lg px-2 py-1 transition-colors"
      >
        <p className="text-xs text-slate-400 font-mono truncate">{entry.expression}</p>
        <p className="text-sm text-violet-300 font-mono font-semibold">= {entry.result}</p>
        <p className="text-[10px] text-slate-500 mt-0.5">
          {new Date(entry.created_at).toLocaleString()} · {entry.mode}
        </p>
      </button>
      <button
        onClick={() => onDelete(entry.id)}
        aria-label="Delete entry"
        className="opacity-0 group-hover:opacity-100 mt-1 p-1 text-slate-500 hover:text-red-400 transition-all rounded"
      >
        <Trash2 size={14} />
      </button>
    </li>
  );
}

export function HistoryPanel() {
  const {
    history,
    isHistoryOpen,
    toggleHistory,
    fetchHistory,
    removeHistoryEntry,
    clearHistory,
    loadFromHistory,
  } = useCalcStore();

  useEffect(() => {
    if (isHistoryOpen) fetchHistory();
  }, [isHistoryOpen, fetchHistory]);

  if (!isHistoryOpen) return null;

  return (
    <aside
      className="flex flex-col bg-slate-900 dark:bg-slate-950 border-l border-slate-700 w-72 shrink-0 h-full overflow-hidden"
      aria-label="Calculation history"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
        <h2 className="text-sm font-semibold text-slate-200">History</h2>
        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              aria-label="Clear all history"
              className="text-xs text-slate-400 hover:text-red-400 flex items-center gap-1 transition-colors"
            >
              <RotateCcw size={12} /> Clear all
            </button>
          )}
          <button
            onClick={toggleHistory}
            aria-label="Close history panel"
            className="p-1 text-slate-400 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Entries */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        {history.length === 0 ? (
          <p className="text-sm text-slate-500 text-center mt-8">No calculations yet.</p>
        ) : (
          <ul>
            {history.map((entry) => (
              <HistoryItem
                key={entry.id}
                entry={entry}
                onLoad={(e) => { loadFromHistory(e); toggleHistory(); }}
                onDelete={removeHistoryEntry}
              />
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
