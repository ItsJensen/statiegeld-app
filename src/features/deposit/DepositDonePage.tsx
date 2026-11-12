import { Navigate } from 'react-router-dom';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { Button, Card } from '../../components/ui';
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

  return (
    <div className="flex flex-col gap-4">
      <Card as="section" aria-labelledby="done-title" className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-accent-700">
          <CircleCheck aria-hidden="true" className="h-6 w-6" />
          <span className="font-bold">Gelukt bij {locationName}</span>
        </div>
        <h2 id="done-title" className="text-balance text-primary">
          {formatEuro(amount)} bijgeschreven
        </h2>
        <p className="text-muted">
          Nieuw saldo: <strong className="text-ink">{formatEuro(balanceAfter)}</strong>
        </p>
      </Card>

      <Card as="section" aria-labelledby="summary-title">
        <h2 id="summary-title" className="mb-2 text-base">
          Samenvatting
        </h2>
        <dl className="flex flex-col divide-y divide-line">
          <div className="flex items-baseline justify-between py-2">
            <dt className="text-muted">Verpakkingen geaccepteerd</dt>
            <dd className="font-bold tabular-nums">{accepted}</dd>
          </div>
          <div className="flex items-baseline justify-between py-2">
            <dt className="text-muted">Verdiende punten</dt>
            <dd className="font-bold tabular-nums">+{points}</dd>
          </div>
          {rejected.length > 0 && (
            <div className="flex items-baseline justify-between py-2">
              <dt className="text-muted">Geweigerd</dt>
              <dd className="font-bold tabular-nums">{rejected.length}</dd>
            </div>
          )}
        </dl>
      </Card>

      {rejected.length > 0 && (
        <Card as="section" aria-labelledby="rejected-title" className="flex flex-col gap-2">
          <h2 id="rejected-title" className="flex items-center gap-2 text-base text-danger-700">
            <CircleAlert aria-hidden="true" className="h-5 w-5 shrink-0" />
            Niet geaccepteerd
          </h2>
          <ul className="flex flex-col gap-1 text-small">
            {Object.entries(rejectedByReason).map(([reason, count]) => (
              <li key={reason}>
                {count} × {reason}. Dit is niet bijgeschreven.
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex flex-col gap-3">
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
