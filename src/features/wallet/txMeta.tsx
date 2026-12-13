import { Gift, Heart, Landmark, PiggyBank, Recycle } from 'lucide-react';
import type { ReactNode } from 'react';
import type { TransactionType } from '../../types';

export interface TxMeta {
  label: string;
  /** Icoon voor in de ronde icoonwikkel van een ListRow (die geeft de witte cirkel) */
  icon: ReactNode;
}

/** Label en icoon per transactietype. Alleen inleveren krijgt de accentkleur. */
export const txMeta: Record<TransactionType, TxMeta> = {
  deposit: { label: 'Inleveren', icon: <Recycle size={20} aria-hidden className="text-accent-700" /> },
  donation: { label: 'Donatie', icon: <Heart size={20} aria-hidden /> },
  payout: { label: 'Uitbetaling', icon: <Landmark size={20} aria-hidden /> },
  reward: { label: 'Beloning', icon: <Gift size={20} aria-hidden /> },
  savings: { label: 'Spaardoel', icon: <PiggyBank size={20} aria-hidden /> },
};
