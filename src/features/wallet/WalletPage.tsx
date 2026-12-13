import { ChartColumn, EyeOff, Heart, Landmark, PiggyBank } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../app/routes';
import { BigNumber, Button, EmptyState, Group, ListRow, SectionTitle, useToast } from '../../components/ui';
import { cn } from '../../lib/cn';
import { formatDate, formatEuro } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import type { Transaction } from '../../types';
import { GoalList } from './GoalList';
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
  const historyHiddenBefore = useAppStore((s) => s.historyHiddenBefore);
  const hideHistory = useAppStore((s) => s.hideHistory);
  const toast = useToast();
  const [confirmHide, setConfirmHide] = useState(false);
  const visible = transactions.filter((t) => !historyHiddenBefore || t.date > historyHiddenBefore);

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
          <ActionTile to={ROUTES.goal} icon={<PiggyBank size={22} aria-hidden />}>
            Sparen
          </ActionTile>
        </div>
      </section>

      <div className="flex flex-col gap-3">
        <SectionTitle>Spaardoelen</SectionTitle>
        <GoalList />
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
          {visible.length === 0 ? (
            <EmptyState
              title={historyHiddenBefore ? 'Geen nieuwe transacties' : 'Nog geen transacties'}
              description="Zodra je statiegeld inlevert, zie je het hier terug."
              action={
                <Button to={ROUTES.map} variant="accent">
                  Zoek een automaat
                </Button>
              }
            />
          ) : (
            <ul>
              {visible.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </ul>
          )}
        </Group>
        {visible.length > 0 &&
          (confirmHide ? (
            <div role="group" aria-label="Geschiedenis verbergen bevestigen" className="flex flex-col gap-3 rounded-group bg-fill p-4">
              <p className="text-[15px] text-ink">
                Je transacties verdwijnen uit deze lijst. Je saldo en statistieken blijven gelijk. Statiegeld Nederland
                bewaart betalingen wel 7 jaar, omdat dat wettelijk verplicht is voor de administratie.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="secondary" onClick={() => setConfirmHide(false)}>
                  Annuleren
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    hideHistory();
                    setConfirmHide(false);
                    toast('Je transactiegeschiedenis is verborgen', { tone: 'info' });
                  }}
                >
                  Verbergen
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              icon={<EyeOff size={18} aria-hidden />}
              onClick={() => setConfirmHide(true)}
              className="self-start"
            >
              Geschiedenis verbergen
            </Button>
          ))}
      </section>
    </div>
  );
}
