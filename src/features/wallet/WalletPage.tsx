import { ChartColumn, Heart, Landmark, Target } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../app/routes';
import { BigNumber, Button, EmptyState, Group, ListRow, ProgressBar, SectionTitle } from '../../components/ui';
import { cn } from '../../lib/cn';
import { formatDate, formatEuro } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import type { Transaction } from '../../types';
import { txMeta } from './txMeta';

function TransactionRow({ tx }: { tx: Transaction }) {
  const meta = txMeta[tx.type];
  const isReward = tx.type === 'reward';
  return (
    <ListRow
      as="li"
      icon={meta.icon}
      title={tx.label}
      subtitle={`${meta.label} · ${formatDate(tx.date)}`}
    >
      {isReward ? (
        <span className="shrink-0 text-[15px] font-semibold text-muted">Punten</span>
      ) : (
        <span
          className={cn(
            'shrink-0 text-[17px] font-semibold tabular-nums',
            tx.amount > 0 ? 'text-accent-700' : 'text-ink',
          )}
        >
          {formatEuro(tx.amount, { signed: true })}
        </span>
      )}
    </ListRow>
  );
}

function ActionTile({ to, icon, children }: { to: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Link
      to={to}
      className={cn(
        'flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-group bg-fill px-2 py-3',
        'text-[15px] leading-none font-semibold text-ink select-none',
        'transition-[background-color,transform] duration-150 ease-(--ease-soft)',
        'hover:bg-fill-2 active:scale-[0.98] active:bg-fill-2',
      )}
    >
      {icon}
      {children}
    </Link>
  );
}

export default function WalletPage() {
  const balance = useAppStore((s) => s.balance);
  const transactions = useAppStore((s) => s.transactions);
  const savingsGoal = useAppStore((s) => s.savingsGoal);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="balance-label" className="flex flex-col gap-5">
        <div>
          <p id="balance-label" className="text-[15px] text-muted">
            Beschikbaar saldo
          </p>
          <div aria-live="polite">
            <BigNumber>{formatEuro(balance)}</BigNumber>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <ActionTile to={ROUTES.donate} icon={<Heart size={22} aria-hidden />}>
            Doneren
          </ActionTile>
          <ActionTile to={ROUTES.payout} icon={<Landmark size={22} aria-hidden />}>
            Uitbetalen
          </ActionTile>
          <ActionTile to={ROUTES.goal} icon={<Target size={22} aria-hidden />}>
            Spaardoel
          </ActionTile>
        </div>
      </section>

      <div className="flex flex-col gap-3">
        {savingsGoal && (
          <Group as="section" aria-label={`Spaardoel ${savingsGoal.name}`} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="min-w-0 text-[17px] font-semibold tracking-normal">{savingsGoal.name}</h2>
              <span className="shrink-0 text-[15px] text-muted tabular-nums">
                {formatEuro(Math.min(balance, savingsGoal.targetAmount))} van {formatEuro(savingsGoal.targetAmount)}
              </span>
            </div>
            <ProgressBar
              value={balance}
              max={savingsGoal.targetAmount}
              label={`Voortgang spaardoel ${savingsGoal.name}`}
            />
          </Group>
        )}
        <Group padded={false}>
          <ListRow
            to={ROUTES.stats}
            icon={<ChartColumn size={20} aria-hidden />}
            title="Statistieken"
            subtitle="Je inleveringen en doneringen"
          />
        </Group>
      </div>

      <section aria-labelledby="tx-heading" className="flex flex-col gap-3">
        <SectionTitle>
          <span id="tx-heading">Transacties</span>
        </SectionTitle>
        <Group padded={false}>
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
            <ul>
              {transactions.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </ul>
          )}
        </Group>
      </section>
    </div>
  );
}
