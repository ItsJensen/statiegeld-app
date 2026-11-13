import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, QrCode, TriangleAlert, CircleCheck } from 'lucide-react';
import { Button, CrowdChip, EmptyState, Group, StatusChip, useToast } from '../../components/ui';
import { ROUTES } from '../../app/routes';
import { USER_POSITION } from '../../data/constants';
import { cn } from '../../lib/cn';
import { distanceKm, formatDistance } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import { useDepositSession } from './depositSession';

type ScanPhase = 'idle' | 'scanning' | 'connected';

const SCAN_MS = 1500;
const REDIRECT_MS = 900;

/** Hoek-streepjes van het QR-kader. */
function Corner({ className }: { className: string }) {
  return <span aria-hidden="true" className={cn('absolute h-8 w-8 border-current', className)} />;
}

export default function ConnectPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const locations = useAppStore((s) => s.locations);
  const startSession = useDepositSession((s) => s.startSession);

  const [phase, setPhase] = useState<ScanPhase>('idle');
  const [overrideId, setOverrideId] = useState<string | null>(null);

  const locParam = params.get('loc');
  const requested = locations.find((l) => l.id === locParam) ?? null;

  const nearestWorking = useMemo(() => {
    const working = locations.filter((l) => l.status === 'working');
    return (
      [...working].sort(
        (a, b) => distanceKm(USER_POSITION, a) - distanceKm(USER_POSITION, b),
      )[0] ?? null
    );
  }, [locations]);

  const override = overrideId ? (locations.find((l) => l.id === overrideId) ?? null) : null;

  // De gekozen locatie is niet bruikbaar zolang de gebruiker geen alternatief heeft gekozen.
  const requestedUnusable = requested !== null && requested.status !== 'working' && !override;
  const target = override ?? (requested?.status === 'working' ? requested : nearestWorking);

  useEffect(() => {
    if (!target) return;
    if (phase === 'scanning') {
      const t = window.setTimeout(() => setPhase('connected'), SCAN_MS);
      return () => window.clearTimeout(t);
    }
    if (phase === 'connected') {
      const t = window.setTimeout(() => {
        startSession({ id: target.id, name: target.name });
        navigate(ROUTES.deposit, { replace: true });
      }, REDIRECT_MS);
      return () => window.clearTimeout(t);
    }
  }, [phase, target, startSession, navigate]);

  if (!target) {
    return (
      <EmptyState
        icon={<MapPin aria-hidden="true" />}
        title="Geen werkende automaat gevonden"
        description="Alle automaten zijn nu defect of vol. Probeer het later opnieuw of bekijk de kaart."
        action={
          <Button to={ROUTES.map} variant="secondary">
            Naar de kaart
          </Button>
        }
      />
    );
  }

  const distance = formatDistance(distanceKm(USER_POSITION, target));
  const busy = phase !== 'idle';

  const linkClass =
    'inline-flex min-h-11 items-center rounded-full px-3 text-[15px] font-semibold text-accent-700 transition-colors duration-150 hover:bg-fill active:bg-fill-2 disabled:text-muted disabled:opacity-60';

  if (requestedUnusable && requested) {
    return (
      <div className="flex flex-col gap-5">
        <Group as="section" aria-labelledby="unusable-title" className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <TriangleAlert aria-hidden="true" className="mt-0.5 shrink-0 text-warn-700" />
            <h2 id="unusable-title">{requested.name} is niet beschikbaar</h2>
          </div>
          <StatusChip status={requested.status} className="self-start" />
          <p className="text-[15px] text-muted">
            {requested.status === 'full'
              ? 'De automaat is vol en neemt even geen verpakkingen aan.'
              : 'De automaat is defect en neemt geen verpakkingen aan.'}
          </p>
        </Group>

        {nearestWorking && (
          <div className="flex flex-col gap-3">
            <p className="text-[15px] text-muted">
              Dichtstbijzijnde werkende automaat:{' '}
              <strong className="font-semibold text-ink">{nearestWorking.name}</strong> (
              {formatDistance(distanceKm(USER_POSITION, nearestWorking))})
            </p>
            <Button
              variant="accent"
              size="lg"
              fullWidth
              onClick={() => setOverrideId(nearestWorking.id)}
            >
              Koppel aan {nearestWorking.name}
            </Button>
          </div>
        )}
        <Link to={ROUTES.map} className={cn(linkClass, 'self-center')}>
          Andere locatie kiezen
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative flex h-[min(300px,36dvh)] items-center justify-center overflow-hidden rounded-sheet bg-ink text-white"
        role="img"
        aria-label="Gesimuleerd camerabeeld met een kader voor de QR-code op de automaat"
      >
        <div
          className={cn(
            'relative size-40',
            phase === 'scanning' && 'motion-safe:animate-pulse',
            phase === 'connected' && 'text-accent',
          )}
        >
          <Corner className="left-0 top-0 rounded-tl-lg border-l-4 border-t-4" />
          <Corner className="right-0 top-0 rounded-tr-lg border-r-4 border-t-4" />
          <Corner className="bottom-0 left-0 rounded-bl-lg border-b-4 border-l-4" />
          <Corner className="bottom-0 right-0 rounded-br-lg border-b-4 border-r-4" />
          <div className="flex h-full items-center justify-center">
            {phase === 'connected' ? (
              <CircleCheck aria-hidden="true" className="size-14 text-accent" />
            ) : (
              <QrCode aria-hidden="true" className="size-14 text-white/40" />
            )}
          </div>
        </div>
        <p className="absolute inset-x-0 bottom-4 px-4 text-center text-[15px] text-white/80">
          Richt je camera op de QR-code op de automaat
        </p>
      </div>

      <section aria-labelledby="target-title" className="flex flex-col gap-1">
        <p className="text-[15px] text-muted">
          {requested || override ? 'Koppelen met' : 'Dichtstbijzijnde werkende automaat'}
        </p>
        <h2 id="target-title">{target.name}</h2>
        <p className="text-[15px] text-muted">
          {target.address} · {distance}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <StatusChip status={target.status} />
          <CrowdChip crowd={target.crowd} />
        </div>
      </section>

      <div role="status" aria-live="polite" className="min-h-6 text-center">
        {phase === 'scanning' && <p className="text-[15px] text-muted">Bezig met scannen…</p>}
        {phase === 'connected' && (
          <p className="text-[15px] font-semibold text-accent-700">Verbonden met {target.name}</p>
        )}
      </div>

      <Button
        variant="accent"
        size="lg"
        fullWidth
        icon={<QrCode aria-hidden="true" />}
        disabled={busy}
        onClick={() => setPhase('scanning')}
      >
        Simuleer scan
      </Button>

      <div className="flex flex-wrap items-center justify-center gap-x-2">
        <Link to={ROUTES.map} className={linkClass}>
          Andere locatie kiezen
        </Link>
        <button
          type="button"
          disabled={busy}
          className={linkClass}
          onClick={() =>
            toast('Bon scannen werkt niet in deze demo. Gebruik de knop Simuleer scan.', {
              tone: 'info',
            })
          }
        >
          Geen QR? Scan je bon
        </button>
      </div>
    </div>
  );
}
