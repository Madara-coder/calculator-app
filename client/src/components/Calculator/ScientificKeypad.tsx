import { CalcButton } from '../ui/CalcButton';
import { Keypad } from './Keypad';
import { useCalcStore } from '../../store/calculatorStore';

export function ScientificKeypad() {
  const { appendToExpression, calculate } = useCalcStore();
  const ap = (c: string) => () => appendToExpression(c);
  const wrap = (fn: string) => () => appendToExpression(fn + '(');

  return (
    <div className="space-y-2">
      {/* Scientific functions */}
      <div className="grid grid-cols-5 gap-2">
        <CalcButton label="sin" onClick={wrap('sin')} variant="function" />
        <CalcButton label="cos" onClick={wrap('cos')} variant="function" />
        <CalcButton label="tan" onClick={wrap('tan')} variant="function" />
        <CalcButton label="π" onClick={ap('pi')} variant="function" aria-label="Pi" />
        <CalcButton label="e" onClick={ap('e')} variant="function" aria-label="Euler" />

        <CalcButton label="sin⁻¹" onClick={wrap('asin')} variant="function" aria-label="arcsin" />
        <CalcButton label="cos⁻¹" onClick={wrap('acos')} variant="function" aria-label="arccos" />
        <CalcButton label="tan⁻¹" onClick={wrap('atan')} variant="function" aria-label="arctan" />
        <CalcButton label="(" onClick={ap('(')} variant="action" />
        <CalcButton label=")" onClick={ap(')')} variant="action" />

        <CalcButton label="log" onClick={wrap('log10')} variant="function" aria-label="log base 10" />
        <CalcButton label="ln" onClick={wrap('log')} variant="function" aria-label="natural log" />
        <CalcButton label="√" onClick={wrap('sqrt')} variant="function" aria-label="square root" />
        <CalcButton label="x²" onClick={ap('^2')} variant="function" aria-label="square" />
        <CalcButton label="xʸ" onClick={ap('^')} variant="function" aria-label="power" />

        <CalcButton label="abs" onClick={wrap('abs')} variant="function" aria-label="absolute value" />
        <CalcButton label="n!" onClick={wrap('factorial')} variant="function" aria-label="factorial" />
        <CalcButton label="1/x" onClick={() => { appendToExpression('1/('); }} variant="function" aria-label="reciprocal" />
        <CalcButton label="exp" onClick={wrap('exp')} variant="function" aria-label="e to the power" />
        <CalcButton label="=" onClick={calculate} variant="equals" aria-label="Calculate" />
      </div>

      {/* Standard keypad underneath */}
      <Keypad />
    </div>
  );
}
