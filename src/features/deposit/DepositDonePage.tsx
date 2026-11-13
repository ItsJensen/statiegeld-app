import { Navigate } from 'react-router-dom';
import { Check, CircleAlert, Package, Star, Wallet } from 'lucide-react';
import { Button, Group, ListRow } from '../../components/ui';
import { ROUTES, connectPath } from '../../app/routes';
import { formatEuro } from '../../lib/format';
import { useDepositSession } from './depositSession';

export default function DepositDonePage() {
  const session = useDepositSession((s) => s.session);

  if (!session || session.phase !== 'done') return <Navigate to={connectPath()} replace />;

  const { amount, balanceAfter, accepted, points, rejected, locationName } = session;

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
          <span className="block text-[44px] leading-[1.1] font-bold tracking-[-0.02em] tabular-nums">
            {formatEuro(amount)}
          </span>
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
            value={accepted}
          />
          <ListRow as="li" icon={<Star size={18} aria-hidden />} title="Punten" value={`+${points}`} />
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
