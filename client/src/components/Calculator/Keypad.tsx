import { useEffect } from 'react';
import { Delete } from 'lucide-react';
import { CalcButton } from '../ui/CalcButton';
import { useCalcStore } from '../../store/calculatorStore';

export function Keypad() {
  const { appendToExpression, deleteLast, clearAll, clearExpression, calculate, hasResult } =
    useCalcStore();

  // Keyboard support
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (/^[0-9+\-*/.()%]$/.test(e.key)) appendToExpression(e.key);
      else if (e.key === 'Enter' || e.key === '=') calculate();
      else if (e.key === 'Backspace') deleteLast();
      else if (e.key === 'Escape') clearAll();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [appendToExpression, deleteLast, clearAll, calculate]);

  const ap = (c: string) => () => appendToExpression(c);

  return (
    <div className="grid grid-cols-4 gap-2">
      {/* Row 1: clear, backspace, %, ÷ */}
      <CalcButton label={hasResult ? 'AC' : 'C'} onClick={hasResult ? clearAll : clearExpression} variant="action" aria-label="Clear" />
      <CalcButton label={<Delete size={18} />} onClick={deleteLast} variant="action" aria-label="Delete" />
      <CalcButton label="%" onClick={ap('%')} variant="action" />
      <CalcButton label="÷" onClick={ap('/')} variant="operator" aria-label="Divide" />

      {/* Row 2: 7 8 9 × */}
      <CalcButton label="7" onClick={ap('7')} />
      <CalcButton label="8" onClick={ap('8')} />
      <CalcButton label="9" onClick={ap('9')} />
      <CalcButton label="×" onClick={ap('*')} variant="operator" aria-label="Multiply" />

      {/* Row 3: 4 5 6 − */}
      <CalcButton label="4" onClick={ap('4')} />
      <CalcButton label="5" onClick={ap('5')} />
      <CalcButton label="6" onClick={ap('6')} />
      <CalcButton label="−" onClick={ap('-')} variant="operator" aria-label="Subtract" />

      {/* Row 4: 1 2 3 + */}
      <CalcButton label="1" onClick={ap('1')} />
      <CalcButton label="2" onClick={ap('2')} />
      <CalcButton label="3" onClick={ap('3')} />
      <CalcButton label="+" onClick={ap('+')} variant="operator" aria-label="Add" />

      {/* Row 5: ± 0 . = */}
      <CalcButton label="+/−" onClick={ap('-')} variant="action" aria-label="Negate" />
      <CalcButton label="0" onClick={ap('0')} />
      <CalcButton label="." onClick={ap('.')} />
      <CalcButton label="=" onClick={calculate} variant="equals" aria-label="Calculate" />
    </div>
  );
}
