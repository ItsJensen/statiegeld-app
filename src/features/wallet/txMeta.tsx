import { Gift, Heart, Landmark, Recycle } from 'lucide-react';
import type { ReactNode } from 'react';
import type { TransactionType } from '../../types';

export interface TxMeta {
  label: string;
  icon: ReactNode;
  /** Klassen voor de ronde icoonachtergrond */
  badge: string;
}

/** Label, icoon en kleur per transactietype. */
export const txMeta: Record<TransactionType, TxMeta> = {
  deposit: { label: 'Inleveren', icon: <Recycle size={20} aria-hidden />, badge: 'bg-accent/15 text-accent-700' },
  donation: { label: 'Donatie', icon: <Heart size={20} aria-hidden />, badge: 'bg-primary-600/10 text-primary-600' },
  payout: { label: 'Uitbetaling', icon: <Landmark size={20} aria-hidden />, badge: 'bg-primary-600/10 text-primary-600' },
  reward: { label: 'Beloning', icon: <Gift size={20} aria-hidden />, badge: 'bg-warn/25 text-warn-700' },
};
