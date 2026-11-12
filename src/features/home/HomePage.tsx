import { ArrowDownToLine, Gift, Heart, Landmark, type LucideIcon, MapPin, ChartColumn, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../app/routes';
import { Button, Card, CrowdChip, ProgressBar, StatusChip } from '../../components/ui';
import { INITIAL_USER, USER_POSITION } from '../../data/constants';
import { distanceKm, formatDate, formatDistance, formatEuro, roundCents } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import type { Transaction, TransactionType } from '../../types';

const transactionIcon: Record<TransactionType, LucideIcon> = {
  deposit: ArrowDownToLine,
  donation: Heart,
  payout: Landmark,
  reward: Gift,
};

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const Icon = transactionIcon[transaction.type];
  const isReward = transaction.type === 'reward';
  return (
    <li className="flex min-h-11 items-center gap-3 py-2">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-600/10 text-primary-600">
        <Icon size={18} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-small font-semibold text-ink">{transaction.label}</p>
        <p className="text-small text-muted">{formatDate(transaction.date)}</p>
      </div>
      <p
        className={
          isReward
            ? 'shrink-0 text-small font-semibold text-primary-600'
            : transaction.amount > 0
              ? 'shrink-0 text-small font-semibold text-accent-700'
              : 'shrink-0 text-small font-semibold text-ink'
        }
      >
        {isReward ? 'Punten' : formatEuro(transaction.amount, { signed: true })}
      </p>
    </li>
  );
}

export default function HomePage() {
  const balance = useAppStore((s) => s.balance);
  const transactions = useAppStore((s) => s.transactions);
  const savingsGoal = useAppStore((s) => s.savingsGoal);
  const locations = useAppStore((s) => s.locations);

  const nearest = [...locations]
    .filter((l) => l.status === 'working')
    .sort((a, b) => distanceKm(USER_POSITION, a) - distanceKm(USER_POSITION, b))[0];

  const latest = transactions.slice(0, 3);
  const goalTarget = savingsGoal?.targetAmount ?? 0;
  const goalRemaining = roundCents(Math.max(0, goalTarget - balance));

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[18px] font-semibold text-ink">Hoi {INITIAL_USER.name}</p>

      <Card as="section" aria-labelledby="home-balance">
        <h2 id="home-balance" className="text-small font-semibold text-muted">
          Je saldo
        </h2>
        <p className="mt-1 text-balance text-primary tabular-nums" aria-live="polite">
          {formatEuro(balance)}
        </p>
        <Button variant="accent" size="lg" fullWidth to={ROUTES.map} className="mt-4">
          Inleveren starten
        </Button>
      </Card>

      <Card as="section" aria-labelledby="home-nearest">
        <h2 id="home-nearest" className="text-[18px] font-semibold text-primary">
          Dichtstbijzijnde automaat
        </h2>
        {nearest ? (
          <>
            <p className="mt-2 font-semibold text-ink">{nearest.name}</p>
            <p className="text-small text-muted">
              {nearest.address} · {formatDistance(distanceKm(USER_POSITION, nearest))}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusChip status={nearest.status} />
              <CrowdChip crowd={nearest.crowd} />
            </div>
          </>
        ) : (
          <p className="mt-2 text-small text-muted">Er is nu geen werkende automaat in de buurt.</p>
        )}
        <Link
          to={ROUTES.map}
          className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-primary-600 underline-offset-2 hover:underline"
        >
          <MapPin size={18} aria-hidden />
          Bekijk op de kaart
        </Link>
      </Card>

      <Card as="section" aria-labelledby="home-goal">
        <h2 id="home-goal" className="text-[18px] font-semibold text-primary">
          Spaardoel
        </h2>
        {savingsGoal ? (
          <>
            <p className="mt-2 text-small text-muted">
              {savingsGoal.name}: {formatEuro(balance)} van {formatEuro(goalTarget)}
            </p>
            <ProgressBar
              className="mt-2"
              value={balance}
              max={goalTarget}
              label={`Voortgang spaardoel: ${savingsGoal.name}`}
            />
            <p className="mt-2 text-small text-muted">
              {goalRemaining > 0 ? `Nog ${formatEuro(goalRemaining)} te gaan.` : 'Je spaardoel is bereikt.'}
            </p>
            <Link
              to={ROUTES.goal}
              className="mt-2 inline-flex min-h-11 items-center gap-1 font-semibold text-primary-600 underline-offset-2 hover:underline"
            >
              Spaardoel bekijken
              <ChevronRight size={18} aria-hidden />
            </Link>
          </>
        ) : (
          <>
            <p className="mt-2 text-small text-muted">
              Je hebt nog geen spaardoel. Stel er een in om je voortgang te volgen.
            </p>
            <Link
              to={ROUTES.goal}
              className="mt-2 inline-flex min-h-11 items-center gap-1 font-semibold text-primary-600 underline-offset-2 hover:underline"
            >
              Spaardoel instellen
              <ChevronRight size={18} aria-hidden />
            </Link>
          </>
        )}
      </Card>

      <Card as="section" aria-labelledby="home-transactions">
        <div className="flex items-center justify-between gap-2">
          <h2 id="home-transactions" className="text-[18px] font-semibold text-primary">
            Laatste transacties
          </h2>
          <Link
            to={ROUTES.wallet}
            className="inline-flex min-h-11 items-center font-semibold text-primary-600 underline-offset-2 hover:underline"
          >
            Alles bekijken
          </Link>
        </div>
        {latest.length > 0 ? (
          <ul className="mt-2 divide-y divide-line">
            {latest.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-small text-muted">Nog geen transacties.</p>
        )}
      </Card>

      <Button variant="secondary" size="md" fullWidth to={ROUTES.stats} icon={<ChartColumn size={20} aria-hidden />}>
        Statistieken bekijken
      </Button>
    </div>
  );
}
