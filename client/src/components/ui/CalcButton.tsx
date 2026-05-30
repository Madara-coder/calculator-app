import { type ReactNode } from 'react';

type Variant = 'default' | 'operator' | 'action' | 'equals' | 'function' | 'memory';

interface CalcButtonProps {
  label: ReactNode;
  onClick: () => void;
  variant?: Variant;
  span2?: boolean;
  disabled?: boolean;
  'aria-label'?: string;
}

const variantClasses: Record<Variant, string> = {
  default:
    'bg-slate-700 hover:bg-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 text-white',
  operator:
    'bg-violet-600 hover:bg-violet-500 text-white font-semibold',
  action:
    'bg-slate-600 hover:bg-slate-500 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-100',
  equals:
    'bg-violet-500 hover:bg-violet-400 text-white font-bold text-xl',
  function:
    'bg-slate-600 hover:bg-slate-500 dark:bg-slate-700 dark:hover:bg-slate-600 text-violet-300 font-medium text-sm',
  memory:
    'bg-slate-700 hover:bg-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-300 text-sm',
};

export function CalcButton({
  label,
  onClick,
  variant = 'default',
  span2 = false,
  disabled = false,
  'aria-label': ariaLabel,
}: CalcButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
      className={`
        ${variantClasses[variant]}
        ${span2 ? 'col-span-2' : ''}
        rounded-xl h-14 flex items-center justify-center
        text-base font-medium transition-all duration-100
        active:scale-95 focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-violet-400 disabled:opacity-40 disabled:cursor-not-allowed
        cursor-pointer select-none
      `}
    >
      {label}
    </button>
  );
}
