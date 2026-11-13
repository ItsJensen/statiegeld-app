import { useId } from 'react';
import { inputClassName } from '../../components/ui';
import { cn } from '../../lib/cn';
import { FieldError } from './FieldError';

interface AmountFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  autoFocus?: boolean;
  /** `lg`: groot bedragveld (32 px) voor het hoofdbedrag van een scherm */
  size?: 'md' | 'lg';
}

/** Tekstveld voor een eurobedrag, met echt label, hint en foutmelding bij het veld. */
export function AmountField({ label, value, onChange, error, hint, autoFocus, size = 'md' }: AmountFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;
  const large = size === 'lg';

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[15px] leading-snug font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-y-0 left-4 flex items-center text-muted',
            large && 'text-[32px] font-bold',
          )}
        >
          €
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0,00"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(inputClassName, 'tabular-nums', large ? 'h-16! pl-12! text-[32px]! font-bold' : 'pl-9!')}
        />
      </div>
      {hint && (
        <p id={hintId} className="text-[15px] leading-snug text-muted">
          {hint}
        </p>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
