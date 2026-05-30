import { useEffect, lazy, Suspense } from 'react';
import { Header } from './components/Layout/Header';
import { Display } from './components/Calculator/Display';
import { Keypad } from './components/Calculator/Keypad';
import { ScientificKeypad } from './components/Calculator/ScientificKeypad';
import { ProgrammerKeypad } from './components/Calculator/ProgrammerKeypad';
import { HistoryPanel } from './components/History/HistoryPanel';
import { useCalcStore } from './store/calculatorStore';

// Lazy-load Recharts-heavy graphing panel so it doesn't bloat the initial bundle.
const GraphingPanel = lazy(() =>
  import('./components/Calculator/GraphingPanel').then((m) => ({ default: m.GraphingPanel }))
);

function CalculatorBody() {
  const { mode } = useCalcStore();

  if (mode === 'graphing') {
    return (
      <main className="flex-1 overflow-y-auto p-4">
        <Suspense fallback={
          <div className="flex items-center justify-center h-48 text-slate-500 text-sm">
            Loading graph engine…
          </div>
        }>
          <GraphingPanel />
        </Suspense>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 flex flex-col">
      <Display />
      {mode === 'standard' && <Keypad />}
      {mode === 'scientific' && <ScientificKeypad />}
      {mode === 'programmer' && <ProgrammerKeypad />}
    </main>
  );
}

export default function App() {
  const { isDark, fetchHistory } = useCalcStore();

  // Sync dark class on initial load from persisted preference.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Pre-fetch history on mount.
  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return (
    <div className="flex flex-col h-screen bg-slate-100 dark:bg-slate-900">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        {/* Calculator panel */}
        <div className="flex flex-col flex-1 max-w-md mx-auto w-full overflow-hidden">
          <CalculatorBody />
        </div>
        {/* History sidebar */}
        <HistoryPanel />
      </div>
    </div>
  );
}
