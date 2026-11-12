import { useId } from 'react';
import { cn } from '../../lib/cn';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  maxLength?: number;
  placeholder?: string;
}

/** Gewoon tekstveld met label en foutmelding bij het veld. */
export function TextField({ label, value, onChange, error, hint, maxLength, placeholder }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'min-h-12 w-full rounded-button border-2 bg-surface px-4 text-[18px] text-ink outline-none transition-colors duration-150 placeholder:text-muted',
          error ? 'border-danger' : 'border-line focus:border-primary-600',
        )}
      />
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
