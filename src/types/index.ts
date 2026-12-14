export type MachineStatus = 'working' | 'defect' | 'full';
export type Crowd = 'quiet' | 'normal' | 'busy';

export interface Review { id: string; author: string; rating: 1|2|3|4|5; text: string; date: string }
export interface Location {
  id: string; name: string; address: string;
  lat: number; lng: number;
  status: MachineStatus; crowd: Crowd;
  openingHours: string;        // bv. "08:00–21:00" (vandaag)
  reviews: Review[];
  /** Alleen bij echte inleverpunten (Statiegeld Nederland, Locatiewijzer). */
  info?: LocationInfo;
}
export interface LocationInfo {
  /** Wat je er kunt inleveren, bv. ['Grote PET-flessen', 'Blikjes'] */
  accepts: string[];
  /** Hoe je je geld krijgt, bv. ['Bonnetje', 'Doneren'] */
  payout: string[];
  hasMachine: boolean;
  freeAccess: boolean;
  bulk: boolean;
  /** Openingstijden ma t/m zo */
  week: string[];
}
export interface Charity { id: string; name: string; description: string; goalAmount: number; raisedAmount: number; verified: boolean }
export type TransactionType = 'deposit' | 'donation' | 'payout' | 'reward' | 'savings';
export interface Transaction { id: string; type: TransactionType; amount: number; date: string; label: string; items?: number }
export type DeliveryOption = 'send' | 'pickup';
/** `store`: tegoedbon die je in een winkel laat zien. `shop`: product dat je laat bezorgen of afhaalt. */
export interface Reward { id: string; kind: 'store' | 'shop'; title: string; description: string; costPoints: number; partner?: string; sponsored?: boolean; delivery?: DeliveryOption[] }
export interface Redemption { code: string; delivery?: DeliveryOption; date: string }
export interface LeaderboardEntry { id: string; name: string; items: number; isUser?: boolean }
export interface FaqItem { id: string; question: string; answer: string; keywords: string[]; category: 'faq' | 'tip' }
/** Spaardoel met een eigen potje, los van het saldo. */
export interface SavingsGoal { id: string; name: string; targetAmount: number; saved: number }
export type ContainerType = 'can' | 'small' | 'large';
