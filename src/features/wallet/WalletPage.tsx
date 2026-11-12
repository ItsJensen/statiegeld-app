import { ChartColumn, ChevronRight, Heart, Landmark, Target } from 'lucide-react';
import { ROUTES } from '../../app/routes';
import { Button, Card, EmptyState, ProgressBar } from '../../components/ui';
import { cn } from '../../lib/cn';
import { formatDate, formatEuro } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import type { Transaction } from '../../types';
import { txMeta } from './txMeta';

function TransactionRow({ tx }: { tx: Transaction }) {
  const meta = txMeta[tx.type];
  const isReward = tx.type === 'reward';
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', meta.badge)}>
        {meta.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">{tx.label}</p>
        <p className="text-small text-muted">
          {meta.label} · {formatDate(tx.date)}
        </p>
      </div>
      {isReward ? (
        <span className="shrink-0 text-small font-semibold text-muted">Punten</span>
      ) : (
        <span
          className={cn(
            'shrink-0 font-bold tabular-nums',
            tx.amount > 0 ? 'text-accent-700' : 'text-ink',
          )}
        >
          {formatEuro(tx.amount, { signed: true })}
        </span>
      )}
    </li>
  );
}

export default function WalletPage() {
  const balance = useAppStore((s) => s.balance);
  const transactions = useAppStore((s) => s.transactions);
  const savingsGoal = useAppStore((s) => s.savingsGoal);

  return (
    <div className="flex flex-col gap-4">
      <Card as="section" aria-labelledby="balance-label">
        <p id="balance-label" className="text-small text-muted">
          Beschikbaar saldo
        </p>
        <p className="text-balance tabular-nums text-primary" aria-live="polite">
          {formatEuro(balance)}
        </p>
        {savingsGoal && (
          <div className="mt-3 flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-small">
              <span className="font-semibold">{savingsGoal.name}</span>
              <span className="shrink-0 text-muted tabular-nums">
                {formatEuro(Math.min(balance, savingsGoal.targetAmount))} van {formatEuro(savingsGoal.targetAmount)}
              </span>
            </div>
            <ProgressBar
              value={balance}
              max={savingsGoal.targetAmount}
              label={`Voortgang spaardoel ${savingsGoal.name}`}
            />
          </div>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button to={ROUTES.donate} icon={<Heart size={20} aria-hidden />}>
          Doneren
        </Button>
        <Button to={ROUTES.payout} variant="secondary" icon={<Landmark size={20} aria-hidden />}>
          Uitbetalen
        </Button>
        <Button
          to={ROUTES.goal}
          variant="secondary"
          fullWidth
          className="col-span-2"
          icon={<Target size={20} aria-hidden />}
        >
          {savingsGoal ? 'Spaardoel aanpassen' : 'Spaardoel instellen'}
        </Button>
      </div>

      <Button to={ROUTES.stats} variant="ghost" fullWidth icon={<ChartColumn size={20} aria-hidden />}>
        Bekijk je statistieken
        <ChevronRight size={18} aria-hidden />
      </Button>

      <section aria-labelledby="tx-heading" className="flex flex-col gap-2">
        <h2 id="tx-heading" className="text-[18px]">
          Transacties
        </h2>
        <Card padded={false}>
          {transactions.length === 0 ? (
            <EmptyState
              title="Nog geen transacties"
              description="Zodra je statiegeld inlevert, zie je het hier terug."
              action={
                <Button to={ROUTES.map} variant="accent">
                  Zoek een automaat
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-line">
              {transactions.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}
