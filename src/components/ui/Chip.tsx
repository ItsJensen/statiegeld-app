import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type ChipTone = 'ok' | 'warn' | 'danger' | 'info' | 'neutral';

export interface ChipProps {
  tone?: ChipTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

// Lichte achtergrond (kleur op 12-15%) + donkere tekstvariant, zodat contrast >= 4,5:1 blijft.
export const chipToneClasses: Record<ChipTone, string> = {
  ok: 'bg-accent/12 text-accent-700',
  warn: 'bg-warn/20 text-warn-700',
  danger: 'bg-danger/12 text-danger-700',
  info: 'bg-primary-600/12 text-primary-600',
  neutral: 'bg-fill-2 text-muted',
};

/** Statische label-pil van 28 px (niet klikbaar). Status altijd met icoon plus tekst. */
export function Chip({ tone = 'neutral', icon, children, className }: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[13px] leading-none font-semibold whitespace-nowrap',
        chipToneClasses[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
