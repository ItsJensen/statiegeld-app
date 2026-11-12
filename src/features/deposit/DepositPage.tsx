import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CircleAlert } from 'lucide-react';
import { Button, Card, ProgressBar } from '../../components/ui';
import { ROUTES, connectPath } from '../../app/routes';
import { DEPOSIT_PER_ITEM } from '../../data/constants';
import { formatEuro, roundCents } from '../../lib/format';
import { useDepositSession } from './depositSession';

const TICK_MS = 400;
const FINISH_DELAY_MS = 700;
const ANNOUNCE_EVERY = 4;

export default function DepositPage() {
  const navigate = useNavigate();
  const session = useDepositSession((s) => s.session);
  const tick = useDepositSession((s) => s.tick);
  const finish = useDepositSession((s) => s.finish);

  const active = session?.phase === 'active';
  const complete = !!session && session.processed >= session.total;

  // Eén verpakking per tik. De cleanup ruimt de timer op (ook bij StrictMode-remount).
  useEffect(() => {
    if (!active || complete) return;
    const id = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(id);
  }, [active, complete, tick]);

  // Alles verwerkt: kort het volle balkje laten zien en dan afronden. finish() is idempotent.
  useEffect(() => {
    if (!active || !complete) return;
    const id = window.setTimeout(finish, FINISH_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [active, complete, finish]);

  // Schermlezer: niet elke tik voorlezen, wel elke 4 verpakkingen, bij een weigering en aan het eind.
  const processed = session?.processed ?? 0;
  const accepted = session?.accepted ?? 0;
  const rejectedCount = session?.rejected.length ?? 0;
  const milestone = Math.floor(processed / ANNOUNCE_EVERY);
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    if (processed === 0) return;
    if (complete) {
      setAnnouncement(`Alles geteld: ${accepted} verpakkingen geaccepteerd.`);
    } else {
      setAnnouncement(`${accepted} verpakkingen geteld.`);
    }
    // Alleen opnieuw bij een mijlpaal, een weigering of het einde, niet bij elke tik.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [milestone, rejectedCount, complete]);

  if (!session) return <Navigate to={connectPath()} replace />;
  if (session.phase === 'done') return <Navigate to={ROUTES.depositDone} replace />;

  const amount = roundCents(session.accepted * DEPOSIT_PER_ITEM);

  const handleDone = () => {
    finish();
    navigate(ROUTES.depositDone, { replace: true });
  };

  return (
    <div className="flex flex-col gap-4">
      <Card as="section" aria-labelledby="count-title" className="flex flex-col gap-4">
        <div>
          <h2 id="count-title" className="text-base text-muted">
            Je levert in bij {session.locationName}
          </h2>
        </div>

        <div className="flex items-end justify-between gap-4" aria-hidden="true">
          <div>
            <div className="text-balance leading-none tabular-nums text-primary">
              {session.accepted}
            </div>
            <div className="mt-1 text-small text-muted">verpakkingen geteld</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold tabular-nums text-accent-700">
              {formatEuro(amount)}
            </div>
            <div className="mt-1 text-small text-muted">statiegeld</div>
          </div>
        </div>

        <ProgressBar
          value={session.processed}
          max={session.total}
          label="Voortgang inleveren"
          tone="accent"
        />
        <p className="text-small text-muted">
          {complete ? 'Alles geteld, even afronden…' : 'Blijf verpakkingen in de automaat doen.'}
        </p>
      </Card>

      {session.rejected.length > 0 && (
        <Card as="section" aria-labelledby="rejected-title" className="flex flex-col gap-2">
          <h2 id="rejected-title" className="flex items-center gap-2 text-base text-danger-700">
            <CircleAlert aria-hidden="true" className="h-5 w-5 shrink-0" />
            Geweigerd ({session.rejected.length})
          </h2>
          <ul className="flex flex-col gap-1 text-small">
            {session.rejected.map((reason, i) => (
              <li key={i}>
                Verpakking geweigerd: {reason}. Dit telt niet mee voor je saldo.
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <Button
        variant="accent"
        size="lg"
        fullWidth
        disabled={session.accepted === 0}
        onClick={handleDone}
      >
        Klaar
      </Button>
    </div>
  );
}
