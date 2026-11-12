import { Target } from 'lucide-react';
import { useMemo } from 'react';
import { ROUTES } from '../../app/routes';
import { Button, Card, ProgressBar } from '../../components/ui';
import { formatEuro, formatMonthShort, roundCents } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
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
  const balance = useAppStore((s) => s.balance);
  const savingsGoal = useAppStore((s) => s.savingsGoal);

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

  const left = savingsGoal ? roundCents(Math.max(0, savingsGoal.targetAmount - balance)) : 0;

  return (
    <div className="flex flex-col gap-4">
      <Card as="section" aria-labelledby="totals-heading">
        <h2 id="totals-heading" className="mb-1 text-[18px]">
          Totalen
        </h2>
        <dl className="divide-y divide-line">
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-3 py-3">
              <dt className="text-muted">{row.label}</dt>
              <dd className="text-[20px] font-bold tabular-nums text-primary">{row.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card as="section" aria-labelledby="chart-heading" className="flex flex-col gap-3">
        <div>
          <h2 id="chart-heading" className="text-[18px]">
            Statiegeld per maand
          </h2>
          <p className="text-small text-muted">Ontvangen in de laatste 6 maanden</p>
        </div>
        <figure role="img" aria-label={chartDescription} className="m-0">
          <div className="grid grid-cols-6 gap-2">
            {months.map((m, i) => {
              const heightPct = maxAmount > 0 ? (m.amount / maxAmount) * 100 : 0;
              const isCurrent = i === months.length - 1;
              return (
                <div key={m.key} className="flex flex-col items-center gap-1" aria-hidden>
                  <span className="text-[13px] font-semibold tabular-nums text-ink">{formatEuro(m.amount)}</span>
                  <div className="flex h-28 w-full items-end">
                    <div
                      className={`w-full rounded-t-md transition-[height] duration-200 ease-out ${
                        isCurrent ? 'bg-accent' : 'bg-primary-600'
                      }`}
                      style={{ height: m.amount > 0 ? `max(4px, ${heightPct}%)` : '2px', opacity: m.amount > 0 ? 1 : 0.35 }}
                    />
                  </div>
                  <span className="text-small text-muted">{m.label}</span>
                </div>
              );
            })}
          </div>
        </figure>
      </Card>

      <Card as="section" aria-labelledby="goal-heading" className="flex flex-col gap-2">
        <h2 id="goal-heading" className="text-[18px]">
          Spaardoel
        </h2>
        {savingsGoal ? (
          <>
            <p className="font-semibold">{savingsGoal.name}</p>
            <ProgressBar
              value={balance}
              max={savingsGoal.targetAmount}
              label={`Voortgang spaardoel ${savingsGoal.name}`}
            />
            <p className="text-small tabular-nums text-muted">
              {formatEuro(Math.min(balance, savingsGoal.targetAmount))} van {formatEuro(savingsGoal.targetAmount)}
              {left > 0 ? `, nog ${formatEuro(left)} te gaan` : ', doel bereikt'}
            </p>
            <Button to={ROUTES.goal} variant="secondary" icon={<Target size={20} aria-hidden />}>
              Spaardoel aanpassen
            </Button>
          </>
        ) : (
          <>
            <p className="text-muted">Je hebt nog geen spaardoel. Stel er een in om je voortgang te volgen.</p>
            <Button to={ROUTES.goal} variant="secondary" icon={<Target size={20} aria-hidden />}>
              Spaardoel instellen
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
