import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface BigNumberProps {
  children: ReactNode;
  as?: 'p' | 'div' | 'span';
  className?: string;
}

/** Saldo-cijfer: 44 px / 700, tabular-nums. Geef de opgemaakte tekst mee (formatEuro). */
export function BigNumber({ children, as: Tag = 'p', className }: BigNumberProps) {
  return (
    <Tag
      className={cn('text-[44px] leading-[1.1] font-bold tracking-[-0.02em] text-ink tabular-nums', className)}
    >
      {children}
    </Tag>
  );
}
