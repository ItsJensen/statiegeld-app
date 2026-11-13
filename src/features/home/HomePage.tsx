import {
  ArrowDownToLine,
  ChartColumn,
  ChevronRight,
  Gift,
  Heart,
  Landmark,
  type LucideIcon,
  Target,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../app/routes';
import {
  BigNumber,
  Button,
  CrowdChip,
  Group,
  ListRow,
  ProgressBar,
  SectionTitle,
  StatusChip,
} from '../../components/ui';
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
  const amountTone = isReward
    ? 'text-muted'
    : transaction.amount > 0
      ? 'text-accent-700'
      : 'text-ink';
  return (
    <ListRow
      as="li"
      icon={<Icon size={18} aria-hidden />}
      title={<span className="block truncate">{transaction.label}</span>}
      subtitle={formatDate(transaction.date)}
    >
      <span className={`shrink-0 text-[17px] font-semibold tabular-nums ${amountTone}`}>
        {isReward ? 'Punten' : formatEuro(transaction.amount, { signed: true })}
      </span>
    </ListRow>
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
    <div className="flex flex-col gap-8">
      <section aria-labelledby="home-balance">
        <p className="text-[17px] text-muted">Hoi {INITIAL_USER.name}</p>
        <p id="home-balance" className="mt-5 text-[15px] text-muted">
          Saldo
        </p>
        <BigNumber>
          <span aria-live="polite">{formatEuro(balance)}</span>
        </BigNumber>
        <Button variant="accent" size="lg" fullWidth to={ROUTES.map} className="mt-5">
          Inleveren starten
        </Button>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Dichtbij</SectionTitle>
        {nearest ? (
          <Group padded={false}>
            <ListRow
              to={`${ROUTES.map}?loc=${encodeURIComponent(nearest.id)}`}
              title={nearest.name}
              subtitle={
                <>
                  {formatDistance(distanceKm(USER_POSITION, nearest))} van je vandaan
                  <span className="mt-2 flex flex-wrap gap-2">
                    <StatusChip status={nearest.status} />
                    <CrowdChip crowd={nearest.crowd} />
                  </span>
                </>
              }
              className="py-3"
            />
          </Group>
        ) : (
          <Group>
            <p className="text-[15px] text-muted">Er is nu geen werkende automaat in de buurt.</p>
          </Group>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Spaardoel</SectionTitle>
        {savingsGoal ? (
          <Group padded={false}>
            <Link
              to={ROUTES.goal}
              className="block p-4 transition-colors duration-150 hover:bg-fill-2/60 active:bg-fill-2"
            >
              <span className="flex items-center gap-3">
                <span className="min-w-0 flex-1 truncate text-[17px] font-semibold text-ink">
                  {savingsGoal.name}
                </span>
                <ChevronRight size={20} aria-hidden className="shrink-0 text-muted" />
              </span>
              <ProgressBar
                className="mt-3"
                value={balance}
                max={goalTarget}
                label={`Voortgang spaardoel: ${savingsGoal.name}`}
              />
              <span className="mt-2 block text-[15px] text-muted">
                {goalRemaining > 0
                  ? `Nog ${formatEuro(goalRemaining)} te gaan`
                  : 'Je spaardoel is bereikt'}
              </span>
            </Link>
          </Group>
        ) : (
          <Group padded={false}>
            <ListRow
              to={ROUTES.goal}
              icon={<Target size={18} aria-hidden />}
              title="Spaardoel instellen"
              subtitle="Stel een doel in om je voortgang te volgen."
            />
          </Group>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle
          action={
            <Link
              to={ROUTES.wallet}
              className="-mr-2 inline-flex min-h-11 items-center rounded-full px-2 text-[15px] font-semibold text-accent-700"
            >
              Alles bekijken
            </Link>
          }
        >
          Laatste activiteit
        </SectionTitle>
        {latest.length > 0 ? (
          <Group as="ul" padded={false}>
            {latest.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </Group>
        ) : (
          <Group>
            <p className="text-[15px] text-muted">Nog geen activiteit.</p>
          </Group>
        )}
      </section>

      <Group padded={false}>
        <ListRow
          to={ROUTES.stats}
          icon={<ChartColumn size={18} aria-hidden />}
          title="Statistieken"
          subtitle="Jouw inleveren in cijfers"
        />
      </Group>
    </div>
  );
}
