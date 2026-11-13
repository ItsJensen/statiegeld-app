import { cn } from '../../lib/cn';

export interface ProgressBarProps {
  value: number;
  /** Standaard 100 */
  max?: number;
  /** Toegankelijke naam, bv. "Voortgang spaardoel". Verplicht voor schermlezers. */
  label: string;
  tone?: 'accent' | 'primary' | 'warn';
  className?: string;
}

const fill = { accent: 'bg-accent', primary: 'bg-primary-600', warn: 'bg-warn' };

export function ProgressBar({ value, max = 100, label, tone = 'accent', className }: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-fill-2', className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-200 ease-(--ease-soft)', fill[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
