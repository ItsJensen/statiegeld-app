import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { TriangleAlert } from 'lucide-react';
import { BigNumber, Button } from '../../components/ui';
import { ROUTES } from '../../app/routes';
import { CONTAINER_LABELS } from '../../data/constants';
import { formatEuro } from '../../lib/format';
import { sessionAmount, useDepositSession } from './depositSession';

const TICK_MS = 400;
const ANNOUNCE_EVERY = 4;

export default function DepositPage() {
  const navigate = useNavigate();
  const session = useDepositSession((s) => s.session);
  const tick = useDepositSession((s) => s.tick);
  const finish = useDepositSession((s) => s.finish);

  const active = session?.phase === 'active';
  // In de simulatie is de 'tas' op een gegeven moment leeg. De gebruiker rondt zelf af met Klaar:
  // de app weet vooraf niet hoeveel je inlevert, dus er is geen voortgangsbalk.
  const bagEmpty = !!session && session.processed >= session.bag.length;

  // Eén verpakking per tik. De cleanup ruimt de timer op (ook bij StrictMode-remount).
  useEffect(() => {
    if (!active || bagEmpty) return;
    const id = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(id);
  }, [active, bagEmpty, tick]);

  // Schermlezer: niet elke tik voorlezen, wel elke 4 verpakkingen, bij een weigering en aan het eind.
  const processed = session?.processed ?? 0;
  const accepted = session?.accepted ?? 0;
  const rejectedCount = session?.rejected.length ?? 0;
  const milestone = Math.floor(processed / ANNOUNCE_EVERY);
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    if (processed === 0) return;
    setAnnouncement(`${accepted} verpakkingen geteld.`);
    // Alleen opnieuw bij een mijlpaal of een weigering, niet bij elke tik.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [milestone, rejectedCount]);

  if (!session) return <Navigate to={ROUTES.connect} replace />;
  if (session.phase === 'done') return <Navigate to={ROUTES.depositDone} replace />;

  const amount = sessionAmount(session);
  const breakdown = (Object.keys(CONTAINER_LABELS) as Array<keyof typeof CONTAINER_LABELS>).filter(
    (type) => session.counts[type] > 0,
  );

  const handleDone = () => {
    finish();
    navigate(ROUTES.depositDone, { replace: true });
  };

  return (
    <div className="flex min-h-full flex-col gap-6">
      <section
        aria-labelledby="count-title"
        className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
      >
        <h2 id="count-title" className="text-[15px] font-normal tracking-normal text-muted">
          Je levert in bij {session.locationName}
        </h2>

        <div aria-hidden="true">
          <BigNumber as="div">{session.accepted}</BigNumber>
          <div className="text-[15px] text-muted">verpakkingen geteld</div>
          <div className="mt-4 text-[20px] leading-tight font-bold tracking-[-0.01em] text-accent-700 tabular-nums">
            {formatEuro(amount)}
          </div>
          <div className="text-[13px] font-medium text-muted">statiegeld</div>
        </div>

        {breakdown.length > 0 && (
          <ul aria-label="Per soort" className="flex flex-wrap justify-center gap-2">
            {breakdown.map((type) => (
              <li key={type} className="rounded-full bg-fill px-3 py-1.5 text-[15px] text-ink tabular-nums">
                {session.counts[type]} × {CONTAINER_LABELS[type].toLowerCase()}
              </li>
            ))}
          </ul>
        )}

        <p className="text-[15px] text-muted">
          Stop je verpakkingen één voor één in de automaat. Ben je klaar? Tik dan op Klaar.
        </p>
      </section>

      {session.rejected.length > 0 && (
        <section
          aria-labelledby="rejected-title"
          className="flex flex-col gap-1 rounded-group bg-warn/15 p-4"
        >
          <h2
            id="rejected-title"
            className="flex items-center gap-2 text-[17px] font-semibold tracking-normal text-warn-700"
          >
            <TriangleAlert aria-hidden="true" size={20} className="shrink-0" />
            Geweigerd ({session.rejected.length})
          </h2>
          <ul className="flex flex-col gap-1 text-[15px] text-ink">
            {session.rejected.map((reason, i) => (
              <li key={i}>
                Verpakking geweigerd: {reason}. Dit telt niet mee voor je saldo.
              </li>
            ))}
          </ul>
        </section>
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
