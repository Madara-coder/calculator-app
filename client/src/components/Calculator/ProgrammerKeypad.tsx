import { useState } from 'react';
import { CalcButton } from '../ui/CalcButton';
import { useCalcStore } from '../../store/calculatorStore';
import { api, getErrorMessage } from '../../services/api';
import type { NumberBase } from '../../types';

const BASES: NumberBase[] = ['DEC', 'HEX', 'OCT', 'BIN'];

export function ProgrammerKeypad() {
  const { base, setBase, expression, appendToExpression, deleteLast, clearAll, calculate, setExpression } =
    useCalcStore();

  const [conversions, setConversions] = useState<Record<NumberBase, string>>({
    DEC: '', HEX: '', OCT: '', BIN: '',
  });
  const [convError, setConvError] = useState('');

  const ap = (c: string) => () => appendToExpression(c);

  async function runConvert() {
    if (!expression.trim()) return;
    setConvError('');
    const targets: NumberBase[] = BASES.filter((b) => b !== base);
    const results: Record<NumberBase, string> = { DEC: '', HEX: '', OCT: '', BIN: '' };
    results[base] = expression;
    try {
      await Promise.all(
        targets.map(async (target) => {
          const r = await api.convert(expression, base, target);
          results[target] = r.result;
        })
      );
      setConversions(results);
    } catch (err) {
      setConvError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-3">
      {/* Base selector */}
      <div className="flex gap-2">
        {BASES.map((b) => (
          <button
            key={b}
            onClick={() => setBase(b)}
            aria-label={`Switch to ${b}`}
            aria-pressed={base === b}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
              base === b
                ? 'bg-violet-600 text-white'
                : 'bg-slate-700 dark:bg-slate-800 text-slate-300 hover:bg-slate-600'
            }`}
          >
            {b}
          </button>
        ))}
      </div>

      {/* Conversion readout */}
      <div className="bg-slate-800 dark:bg-slate-950 rounded-xl p-3 space-y-1 text-xs font-mono">
        {convError ? (
          <p className="text-red-400">{convError}</p>
        ) : (
          BASES.map((b) => (
            <div key={b} className="flex justify-between">
              <span className="text-slate-500">{b}</span>
              <span
                className={`text-right break-all max-w-[200px] cursor-pointer hover:text-violet-400 ${
                  b === base ? 'text-white' : 'text-slate-300'
                }`}
                title="Click to load"
                onClick={() => { if (conversions[b]) setExpression(conversions[b]); }}
              >
                {conversions[b] || '—'}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Hex extra keys */}
      {base === 'HEX' && (
        <div className="grid grid-cols-6 gap-2">
          {['A', 'B', 'C', 'D', 'E', 'F'].map((h) => (
            <CalcButton key={h} label={h} onClick={ap(h)} variant="memory" />
          ))}
        </div>
      )}

      {/* Bitwise ops */}
      <div className="grid grid-cols-4 gap-2">
        <CalcButton label="AND" onClick={ap(' bitAnd(')} variant="function" aria-label="Bitwise AND" />
        <CalcButton label="OR" onClick={ap(' bitOr(')} variant="function" aria-label="Bitwise OR" />
        <CalcButton label="XOR" onClick={ap(' bitXor(')} variant="function" aria-label="Bitwise XOR" />
        <CalcButton label="NOT" onClick={ap('bitNot(')} variant="function" aria-label="Bitwise NOT" />
        <CalcButton label="<<" onClick={ap(' leftShift(')} variant="function" aria-label="Left shift" />
        <CalcButton label=">>" onClick={ap(' rightArithShift(')} variant="function" aria-label="Right shift" />
        <CalcButton label="MOD" onClick={ap('%')} variant="function" aria-label="Modulo" />
        <CalcButton label="Conv" onClick={runConvert} variant="operator" aria-label="Convert bases" />
      </div>

      {/* Numeric grid */}
      <div className="grid grid-cols-4 gap-2">
        <CalcButton label="C" onClick={clearAll} variant="action" />
        <CalcButton label="(" onClick={ap('(')} variant="action" />
        <CalcButton label=")" onClick={ap(')')} variant="action" />
        <CalcButton label="÷" onClick={ap('/')} variant="operator" />

        {['7', '8', '9'].map((n) => (
          <CalcButton key={n} label={n} onClick={ap(n)} disabled={base === 'BIN'} />
        ))}
        <CalcButton label="×" onClick={ap('*')} variant="operator" />

        {['4', '5', '6'].map((n) => (
          <CalcButton key={n} label={n} onClick={ap(n)} disabled={base === 'BIN'} />
        ))}
        <CalcButton label="−" onClick={ap('-')} variant="operator" />

        {['1', '2', '3'].map((n) => (
          <CalcButton key={n} label={n} onClick={ap(n)} disabled={base === 'BIN' && n !== '1'} />
        ))}
        <CalcButton label="+" onClick={ap('+')} variant="operator" />

        <CalcButton label="0" onClick={ap('0')} span2 />
        <CalcButton label="." onClick={ap('.')} disabled={base !== 'DEC'} />
        <CalcButton label="=" onClick={calculate} variant="equals" />
      </div>
    </div>
  );
}
