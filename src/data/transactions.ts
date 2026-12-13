import type { Transaction } from '../types';

function daysAgo(days: number, hour = 14): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

/**
 * Startgeschiedenis van Lotte, nieuwste eerst.
 * Bedragen zijn getekend: positief = bijschrijving, negatief = afschrijving.
 * Klopt met de startdata: 96 verpakkingen = € 14,90 statiegeld, minus € 5,00 uitbetaald,
 * € 4,50 gedoneerd en € 2,00 naar het spaardoel = saldo € 3,40.
 */
export function createInitialTransactions(): Transaction[] {
  return [
    { id: 'tx-7', type: 'savings', amount: -2, date: daysAgo(3, 19), label: 'Naar spaardoel Nieuwe hardloopschoenen' },
    { id: 'tx-6', type: 'deposit', amount: 2, date: daysAgo(3, 18), label: 'Inleveren bij Jumbo Oudegracht', items: 10 },
    { id: 'tx-5', type: 'donation', amount: -4.5, date: daysAgo(7, 16), label: 'Donatie aan Egelopvang Zeist' },
    { id: 'tx-4', type: 'deposit', amount: 4.2, date: daysAgo(18, 12), label: 'Inleveren bij Albert Heijn Vredenburg', items: 28 },
    { id: 'tx-3', type: 'payout', amount: -5, date: daysAgo(35, 10), label: 'Uitbetaling naar je rekening' },
    { id: 'tx-2', type: 'deposit', amount: 4.2, date: daysAgo(50, 17), label: 'Inleveren bij Jumbo Oudegracht', items: 28 },
    { id: 'tx-1', type: 'deposit', amount: 4.5, date: daysAgo(70, 11), label: 'Inleveren bij Plus Biltstraat', items: 30 },
  ];
}

export const initialTransactions: Transaction[] = createInitialTransactions();
