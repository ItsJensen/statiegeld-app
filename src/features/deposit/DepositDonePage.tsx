import { Navigate } from 'react-router-dom';
import { Check, CircleAlert, Package, Star, Wallet } from 'lucide-react';
import { BigNumber, Button, Group, ListRow } from '../../components/ui';
import { ROUTES } from '../../app/routes';
import { CONTAINER_LABELS, DEPOSIT_VALUES } from '../../data/constants';
import { formatEuro } from '../../lib/format';
import { useDepositSession } from './depositSession';

export default function DepositDonePage() {
  const session = useDepositSession((s) => s.session);

  if (!session || session.phase !== 'done') return <Navigate to={ROUTES.connect} replace />;

  const { amount, balanceAfter, accepted, points, rejected, locationName, counts } = session;
  const types = (Object.keys(CONTAINER_LABELS) as Array<keyof typeof CONTAINER_LABELS>).filter((t) => counts[t] > 0);

  // Groepeer geweigerde verpakkingen per reden.
  const rejectedByReason = rejected.reduce<Record<string, number>>((acc, reason) => {
    acc[reason] = (acc[reason] ?? 0) + 1;
    return acc;
  }, {});
  const rejectedSummary = Object.entries(rejectedByReason)
    .map(([reason, count]) => `${count} × ${reason}, niet bijgeschreven`)
    .join(' · ');

  return (
    <div className="flex min-h-full flex-col gap-6">
      <section
        aria-labelledby="done-title"
        className="flex flex-col items-center gap-5 pt-2 text-center"
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-accent text-white">
          <Check size={34} strokeWidth={2.6} aria-hidden="true" />
        </span>
        <h2 id="done-title">
          <BigNumber as="span" className="block">
            {formatEuro(amount)}
          </BigNumber>
          <span className="mt-1 block text-[17px] leading-snug font-normal tracking-normal text-muted">
            bijgeschreven bij {locationName}
          </span>
        </h2>
      </section>

      <section aria-label="Samenvatting">
        <Group as="ul" padded={false}>
          <ListRow
            as="li"
            icon={<Wallet size={18} aria-hidden />}
            title="Nieuw saldo"
            value={<span className="font-semibold text-ink">{formatEuro(balanceAfter)}</span>}
          />
          <ListRow
            as="li"
            icon={<Package size={18} aria-hidden />}
            title="Verpakkingen"
            subtitle={types
              .map((t) => `${counts[t]} × ${CONTAINER_LABELS[t].toLowerCase()} à ${formatEuro(DEPOSIT_VALUES[t])}`)
              .join(' · ')}
            value={accepted}
          />
          <ListRow as="li" icon={<Star size={18} aria-hidden />} title="Punten" subtitle="1 punt per 5 cent statiegeld" value={`+${points}`} />
          {rejected.length > 0 && (
            <ListRow
              as="li"
              icon={<CircleAlert size={18} aria-hidden className="text-warn-700" />}
              title="Geweigerd"
              subtitle={rejectedSummary}
              value={rejected.length}
            />
          )}
        </Group>
      </section>

      <div className="mt-auto flex flex-col gap-2">
        <Button variant="accent" size="lg" fullWidth to={ROUTES.donate}>
          Doneer een deel
        </Button>
        <Button variant="secondary" fullWidth to={ROUTES.payout}>
          Uitbetalen
        </Button>
        <Button variant="ghost" fullWidth to={ROUTES.home}>
          Terug naar home
        </Button>
      </div>
    </div>
  );
}
