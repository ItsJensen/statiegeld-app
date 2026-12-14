import { Activity, Clock, Coins, MapPin, Recycle, Star } from 'lucide-react';
import { useId, useMemo, useState, type FormEvent } from 'react';
import { openRoute } from './route';
import {
  Button,
  CrowdChip,
  Group,
  ListRow,
  SectionTitle,
  Sheet,
  StatusChip,
  textareaClassName,
  useToast,
} from '../../components/ui';
import { useLocations } from '../../data/useLocations';
import { useEffectivePosition } from '../../lib/userPosition';
import { cn } from '../../lib/cn';
import { distanceKm, formatDate, formatDistance } from '../../lib/format';
import { findBlockedWords } from '../../lib/wordFilter';
import { useAbTest } from '../../store/useAbTest';
import { useAppStore } from '../../store/useAppStore';
import type { Location, MachineStatus, Review } from '../../types';

interface LocationSheetProps {
  /** Te tonen locatie; null = gesloten */
  location: Location | null;
  onClose: () => void;
  /** Wissel naar een andere locatie (bv. de voorgestelde werkende automaat) */
  onSelectLocation: (id: string) => void;
}

const BLOCKED_REASON: Record<Exclude<MachineStatus, 'working'>, string> = {
  defect: 'Deze automaat is defect. Inleveren is hier nu niet mogelijk.',
  full: 'Deze automaat is vol en neemt tijdelijk geen verpakkingen aan.',
};

function formatRating(value: number): string {
  return value.toFixed(1).replace('.', ',');
}

export function LocationSheet({ location, onClose, onSelectLocation }: LocationSheetProps) {
  return (
    <Sheet open={location !== null} onClose={onClose} title={location?.name ?? ''}>
      {location && (
        <SheetContent key={location.id} location={location} onSelectLocation={onSelectLocation} />
      )}
    </Sheet>
  );
}

function SheetContent({
  location,
  onSelectLocation,
}: {
  location: Location;
  onSelectLocation: (id: string) => void;
}) {
  const allLocations = useLocations();
  const userPos = useEffectivePosition();

  const average = useMemo(() => {
    if (location.reviews.length === 0) return null;
    return location.reviews.reduce((sum, r) => sum + r.rating, 0) / location.reviews.length;
  }, [location.reviews]);

  const nearestWorking = useMemo(() => {
    if (location.status === 'working') return null;
    return (
      allLocations
        .filter((l) => l.status === 'working' && l.id !== location.id)
        .map((l) => ({ l, km: distanceKm(userPos, l) }))
        .sort((a, b) => a.km - b.km)[0] ?? null
    );
  }, [allLocations, location.id, location.status, userPos]);

  const canDeposit = location.status === 'working';
  const reasonId = useId();
  const reviewCount = location.reviews.length;

  return (
    <div className="flex flex-col gap-6">
      <Group padded={false}>
        <ListRow
          icon={<MapPin size={20} aria-hidden />}
          title={
            <>
              <span className="sr-only">Adres: </span>
              {location.address}
            </>
          }
        />
        <ListRow
          icon={<Clock size={20} aria-hidden />}
          title={
            <>
              <span className="sr-only">Openingstijden: </span>
              {location.info ? `Vandaag ${location.openingHours}` : location.openingHours}
            </>
          }
        />
        {location.info && (
          <>
            <ListRow
              icon={<Recycle size={20} aria-hidden />}
              title={location.info.hasMachine ? 'Statiegeldautomaat aanwezig' : 'Geen automaat: inleveren bij de balie'}
              subtitle={location.info.accepts.join(' · ')}
            />
            {location.info.payout.length > 0 && (
              <ListRow
                icon={<Coins size={20} aria-hidden />}
                title="Je geld krijgen via"
                subtitle={location.info.payout.join(' · ')}
              />
            )}
          </>
        )}
        <ListRow
          icon={<Activity size={20} aria-hidden />}
          title={
            <span className="flex flex-wrap items-center gap-2 py-0.5">
              <StatusChip status={location.status} />
              <CrowdChip crowd={location.crowd} />
            </span>
          }
          subtitle={location.info ? 'Status en drukte zijn gesimuleerd in deze demo' : undefined}
        />
        <ListRow
          icon={<Star size={20} className="fill-warn text-warn" aria-hidden />}
          title={average === null ? 'Nog geen beoordelingen' : `${formatRating(average)} van 5`}
          subtitle={average === null ? undefined : `${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`}
        />
      </Group>

      <div className="flex flex-col gap-3">
        {canDeposit ? (
          <Button variant="accent" size="lg" fullWidth onClick={() => openRoute(location)}>
            Route hierheen
          </Button>
        ) : (
          <>
            <Button variant="accent" size="lg" fullWidth disabled aria-describedby={reasonId}>
              Route hierheen
            </Button>
            <p id={reasonId} className={cn('text-[15px]', location.status === 'full' ? 'text-warn-700' : 'text-danger-700')}>
              {BLOCKED_REASON[location.status as Exclude<MachineStatus, 'working'>]}
            </p>
            {nearestWorking && (
              <Group padded={false}>
                <ListRow
                  onClick={() => onSelectLocation(nearestWorking.l.id)}
                  chevron
                  title={nearestWorking.l.name}
                  subtitle={`Dichtstbijzijnde werkende automaat \u00b7 ${formatDistance(nearestWorking.km)}`}
                  aria-label={`Bekijk ${nearestWorking.l.name}, dichtstbijzijnde werkende automaat, ${formatDistance(nearestWorking.km)}`}
                />
              </Group>
            )}
          </>
        )}
      </div>

      <section aria-label="Reviews van deze automaat" className="flex flex-col gap-3">
        <SectionTitle as="h3">
          Reviews van deze automaat
        </SectionTitle>
        {reviewCount === 0 ? (
          <p className="text-muted">Nog geen reviews. Schrijf de eerste.</p>
        ) : (
          <Group as="ul" padded={false}>
            {location.reviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </Group>
        )}
      </section>

      <ReviewForm locationId={location.id} />
    </div>
  );
}

function ReviewItem({ review }: { review: Review }) {
  return (
    <li className="list-row flex flex-col gap-1 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold text-ink">{review.author}</span>
        <span className="text-[15px] text-muted">{formatDate(review.date)}</span>
      </div>
      <p className="flex items-center gap-1">
        <span className="flex" aria-hidden>
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} size={16} className={n <= review.rating ? 'fill-warn text-warn' : 'text-fill-2'} />
          ))}
        </span>
        <span className="sr-only">{review.rating} van 5 sterren</span>
      </p>
      <p className="text-ink">{review.text}</p>
    </li>
  );
}

const TEXT_MIN = 5;
const TEXT_MAX = 280;

interface FormErrors {
  rating?: string;
  text?: string;
}

function ReviewForm({ locationId }: { locationId: string }) {
  const addReview = useAppStore((s) => s.addReview);
  const toast = useToast();
  const uid = useId();
  const userName = useAppStore((s) => s.userName);
  // A/B-test: versie A heeft een keuze voor anoniem, versie B niet.
  const allowAnonymous = useAbTest((s) => s.variants.review) === 'A';
  const [anonymous, setAnonymous] = useState(false);
  const [rating, setRating] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const nameId = `${uid}-name`;
  const textId = `${uid}-text`;
  const ratingId = `${uid}-rating`;

  // Een fout verdwijnt zodra het veld geldig wordt.
  const clearError = (field: keyof FormErrors) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedText = text.trim();
    const next: FormErrors = {};
    if (rating === 0) next.rating = 'Kies een aantal sterren.';
    if (trimmedText.length < TEXT_MIN) next.text = `Schrijf minimaal ${TEXT_MIN} tekens.`;
    else if (findBlockedWords(trimmedText).length > 0)
      next.text = 'Je review bevat woorden die niet zijn toegestaan. Pas je tekst aan.';
    setErrors(next);
    if (next.rating || next.text) {
      if (next.rating) document.getElementById(`${ratingId}-1`)?.focus();
      else document.getElementById(textId)?.focus();
      return;
    }
    if (rating === 0) return;
    addReview(locationId, { author: allowAnonymous && anonymous ? 'Anoniem' : userName, rating, text: trimmedText });
    toast('Bedankt, je review staat erbij.', { tone: 'success' });
    setText('');
    setRating(0);
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby={`${uid}-title`} className="flex flex-col gap-4">
      <h3 id={`${uid}-title`} className="text-[20px] leading-tight font-bold tracking-[-0.01em]">
        Schrijf een review
      </h3>

      {allowAnonymous ? (
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-[15px] font-semibold text-ink">Plaatsen als</legend>
        {(
          [
            [false, userName, 'Je gebruikersnaam staat bij je review.'],
            [true, 'Anoniem', 'Je naam wordt niet getoond.'],
          ] as const
        ).map(([value, label, hint]) => (
          <label
            key={label}
            className={cn(
              'flex min-h-13 cursor-pointer items-center gap-3 rounded-field bg-fill px-4 py-2 ring-2 transition-shadow duration-150',
              anonymous === value ? 'ring-accent-700' : 'ring-transparent',
            )}
          >
            <input
              id={value ? undefined : nameId}
              type="radio"
              name={nameId}
              checked={anonymous === value}
              onChange={() => setAnonymous(value)}
              className="size-5 accent-[var(--color-accent-700)]"
            />
            <span className="flex flex-col">
              <span className="text-[17px] text-ink">{label}</span>
              <span className="text-[13px] text-muted">{hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      ) : (
        <p className="text-[15px] text-muted">
          Je review staat erbij als <strong className="font-semibold text-ink">{userName}</strong>.
        </p>
      )}

      <fieldset
        className="flex flex-col gap-1.5"
        aria-describedby={errors.rating ? `${ratingId}-error` : undefined}
      >
        <legend className="mb-1.5 text-[15px] font-semibold text-ink">Beoordeling</legend>
        <div className="flex gap-1">
          {([1, 2, 3, 4, 5] as const).map((n) => (
            <label
              key={n}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-700"
            >
              <input
                id={`${ratingId}-${n}`}
                type="radio"
                name={ratingId}
                value={n}
                checked={rating === n}
                onChange={() => {
                  setRating(n);
                  clearError('rating');
                }}
                className="sr-only"
              />
              <Star
                size={30}
                aria-hidden
                className={n <= rating ? 'fill-warn text-warn-700' : 'text-muted'}
              />
              <span className="sr-only">{n === 1 ? '1 ster' : `${n} sterren`}</span>
            </label>
          ))}
        </div>
        {errors.rating && (
          <p id={`${ratingId}-error`} role="alert" className="text-[15px] text-danger-700">
            {errors.rating}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={textId} className="text-[15px] font-semibold text-ink">
          Je ervaring met deze automaat
        </label>
        <textarea
          id={textId}
          rows={3}
          maxLength={TEXT_MAX}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (e.target.value.trim().length >= TEXT_MIN) clearError('text');
          }}
          aria-invalid={errors.text ? true : undefined}
          aria-describedby={errors.text ? `${textId}-error` : `${textId}-count`}
          className={cn(textareaClassName, 'resize-y')}
        />
        <div className="flex justify-between gap-3">
          {errors.text ? (
            <p id={`${textId}-error`} role="alert" className="text-[15px] text-danger-700">
              {errors.text}
            </p>
          ) : (
            <span />
          )}
          <span id={`${textId}-count`} className="text-[15px] text-muted tabular-nums">
            {text.length}/{TEXT_MAX}
          </span>
        </div>
      </div>

      <Button type="submit" variant="primary" fullWidth>
        Review plaatsen
      </Button>
    </form>
  );
}
