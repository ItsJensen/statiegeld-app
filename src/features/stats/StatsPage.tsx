import { useMemo } from 'react';
import { Group, SectionTitle } from '../../components/ui';
import { cn } from '../../lib/cn';
import { formatEuro, formatMonthShort, roundCents } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import { GoalList } from '../wallet/GoalList';
import type { Transaction } from '../../types';

interface MonthBucket {
  key: string;
  label: string;
  amount: number;
}

/** Statiegeld per maand voor de laatste 6 maanden (inclusief de huidige), uit de deposit-transacties. */
function lastSixMonths(transactions: Transaction[]): MonthBucket[] {
  const now = new Date();
  const buckets: MonthBucket[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 15);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: formatMonthShort(d.toISOString()),
      amount: 0,
    });
  }
  for (const tx of transactions) {
    if (tx.type !== 'deposit') continue;
    const d = new Date(tx.date);
    const bucket = buckets.find((b) => b.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (bucket) bucket.amount = roundCents(bucket.amount + tx.amount);
  }
  return buckets;
}

function sum(transactions: Transaction[], type: Transaction['type']): number {
  return roundCents(transactions.filter((t) => t.type === type).reduce((acc, t) => acc + Math.abs(t.amount), 0));
}

export default function StatsPage() {
  const transactions = useAppStore((s) => s.transactions);
  const totalItems = useAppStore((s) => s.totalItems);

  const received = sum(transactions, 'deposit');
  const donated = sum(transactions, 'donation');
  const paidOut = sum(transactions, 'payout');
  const months = useMemo(() => lastSixMonths(transactions), [transactions]);
  const maxAmount = Math.max(...months.map((m) => m.amount), 0);

  const chartDescription = `Statiegeld ontvangen per maand: ${months
    .map((m) => `${m.label} ${formatEuro(m.amount)}`)
    .join(', ')}.`;

  const rows: { label: string; value: string }[] = [
    { label: 'Verpakkingen ingeleverd', value: new Intl.NumberFormat('nl-NL').format(totalItems) },
    { label: 'Statiegeld ontvangen', value: formatEuro(received) },
    { label: 'Gedoneerd', value: formatEuro(donated) },
    { label: 'Uitbetaald', value: formatEuro(paidOut) },
  ];


  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="totals-heading" className="flex flex-col gap-3">
        <SectionTitle>
          <span id="totals-heading">Totalen</span>
        </SectionTitle>
        <Group>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
            {rows.map((row) => (
              <div key={row.label} className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-[15px] leading-snug text-muted">{row.label}</dt>
                <dd className="m-0 text-[20px] leading-tight font-bold tracking-[-0.01em] text-ink tabular-nums">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </Group>
      </section>

      <section aria-labelledby="chart-heading" className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <SectionTitle>
            <span id="chart-heading">Statiegeld per maand</span>
          </SectionTitle>
          <p className="text-[15px] leading-snug text-muted">Ontvangen in de laatste 6 maanden</p>
        </div>
        <Group>
          <figure role="img" aria-label={chartDescription} className="m-0">
            <div className="grid grid-cols-6 gap-2">
              {months.map((m, i) => {
                const heightPct = maxAmount > 0 ? (m.amount / maxAmount) * 100 : 0;
                const isCurrent = i === months.length - 1;
                return (
                  <div key={m.key} className="flex min-w-0 flex-col items-center gap-1.5" aria-hidden>
                    <span className="text-[13px] leading-none font-semibold text-ink tabular-nums">
                      {formatEuro(m.amount)}
                    </span>
                    <div className="flex h-28 w-full items-end">
                      <div
                        className={cn(
                          'w-full rounded-t-md transition-[height] duration-200 ease-(--ease-soft)',
                          m.amount <= 0 ? 'bg-fill-2' : isCurrent ? 'bg-accent' : 'bg-accent/45',
                        )}
                        style={{ height: m.amount > 0 ? `max(4px, ${heightPct}%)` : '2px' }}
                      />
                    </div>
                    <span
                      className={cn(
                        'text-[13px] leading-none',
                        isCurrent ? 'font-semibold text-ink' : 'font-medium text-muted',
                      )}
                    >
                      {m.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </figure>
        </Group>
      </section>

      <section aria-labelledby="goal-heading" className="flex flex-col gap-3">
        <SectionTitle>
          <span id="goal-heading">Spaardoelen</span>
        </SectionTitle>
        <GoalList />
      </section>
    </div>
  );
}
