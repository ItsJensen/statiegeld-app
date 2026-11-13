import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface BigNumberProps {
  children: ReactNode;
  as?: 'p' | 'div' | 'span';
  /** `md`: 44 px (saldo, punten). `sm`: 32 px voor een tweede cijfer op hetzelfde scherm. */
  size?: 'sm' | 'md';
  className?: string;
}

const sizes = {
  md: 'text-[44px] leading-[1.1]',
  sm: 'text-[32px] leading-[1.15]',
};

/** Saldo-cijfer: 44 px / 700, tabular-nums. Geef de opgemaakte tekst mee (formatEuro). */
export function BigNumber({ children, as: Tag = 'p', size = 'md', className }: BigNumberProps) {
  return (
    <Tag className={cn(sizes[size], 'font-bold tracking-[-0.02em] text-ink tabular-nums', className)}>
      {children}
    </Tag>
  );
}
