import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type ChipTone = 'ok' | 'warn' | 'danger' | 'info' | 'neutral';

export interface ChipProps {
  tone?: ChipTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

// Lichte achtergrond + donkere tekstvariant, zodat contrast >= 4,5:1 blijft.
export const chipToneClasses: Record<ChipTone, string> = {
  ok: 'bg-accent/15 text-accent-700',
  warn: 'bg-warn/25 text-warn-700',
  danger: 'bg-danger/15 text-danger-700',
  info: 'bg-primary-600/10 text-primary-600',
  neutral: 'bg-line/70 text-muted',
};

/** Statische label-pil (niet klikbaar). Voor filterknoppen: gebruik een eigen <button> met chip-stijl. */
export function Chip({ tone = 'neutral', icon, children, className }: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-3 py-1 text-small font-semibold whitespace-nowrap',
        chipToneClasses[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
