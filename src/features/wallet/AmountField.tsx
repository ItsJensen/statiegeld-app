import { useId } from 'react';
import { cn } from '../../lib/cn';

interface AmountFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  autoFocus?: boolean;
}

/** Tekstveld voor een eurobedrag, met echt label, hint en foutmelding bij het veld. */
export function AmountField({ label, value, onChange, error, hint, autoFocus }: AmountFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold text-ink">
        {label}
      </label>
      <div
        className={cn(
          'flex min-h-12 items-center gap-2 rounded-button border-2 bg-surface px-4 transition-colors duration-150',
          error ? 'border-danger' : 'border-line focus-within:border-primary-600',
        )}
      >
        <span aria-hidden className="text-muted">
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
          className="min-h-11 w-full bg-transparent text-[18px] text-ink outline-none placeholder:text-muted"
        />
      </div>
      {hint && (
        <p id={hintId} className="text-small text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-small font-semibold text-danger-700">
          {error}
        </p>
      )}
    </div>
  );
}
