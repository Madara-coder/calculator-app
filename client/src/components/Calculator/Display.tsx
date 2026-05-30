import { useCalcStore } from '../../store/calculatorStore';

export function Display() {
  const { expression, result, error, isLoading, mode, base } = useCalcStore();

  const displayExpr = expression || '0';
  const displayResult = error ?? (isLoading ? '…' : result);

  return (
    <div
      className="bg-slate-800 dark:bg-slate-950 rounded-2xl p-5 mb-4 min-h-[120px] flex flex-col justify-between select-none"
      aria-label="Calculator display"
      role="region"
    >
      {/* Mode badge */}
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          {mode}
        </span>
        {mode === 'programmer' && (
          <span className="text-xs font-mono bg-violet-600 text-white px-2 py-0.5 rounded-full">
            {base}
          </span>
        )}
      </div>

      {/* Expression */}
      <div
        className="text-right text-slate-300 dark:text-slate-400 text-lg font-mono leading-tight min-h-[28px] break-all"
        aria-label="Current expression"
      >
        {displayExpr}
      </div>

      {/* Result / Error */}
      <div
        className={`text-right text-3xl font-bold font-mono leading-tight mt-2 break-all ${
          error
            ? 'text-red-400'
            : 'text-white'
        }`}
        aria-label={error ? 'Error' : 'Result'}
        aria-live="polite"
        aria-atomic="true"
      >
        {displayResult || (expression ? '' : '0')}
      </div>
    </div>
  );
}
