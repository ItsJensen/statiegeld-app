import { Clock, MapPin, Star } from 'lucide-react';
import { useId, useMemo, useState, type FormEvent } from 'react';
import { connectPath } from '../../app/routes';
import { Button, CrowdChip, Sheet, StatusChip, useToast } from '../../components/ui';
import { INITIAL_USER, USER_POSITION } from '../../data/constants';
import { cn } from '../../lib/cn';
import { distanceKm, formatDate, formatDistance } from '../../lib/format';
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
  const allLocations = useAppStore((s) => s.locations);

  const average = useMemo(() => {
    if (location.reviews.length === 0) return null;
    return location.reviews.reduce((sum, r) => sum + r.rating, 0) / location.reviews.length;
  }, [location.reviews]);

  const nearestWorking = useMemo(() => {
    if (location.status === 'working') return null;
    return (
      allLocations
        .filter((l) => l.status === 'working' && l.id !== location.id)
        .map((l) => ({ l, km: distanceKm(USER_POSITION, l) }))
        .sort((a, b) => a.km - b.km)[0] ?? null
    );
  }, [allLocations, location.id, location.status]);

  const canDeposit = location.status === 'working';
  const reasonId = useId();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <p className="flex items-start gap-2 text-ink">
          <MapPin size={20} className="mt-0.5 shrink-0 text-muted" aria-hidden />
          <span>
            <span className="sr-only">Adres: </span>
            {location.address}
          </span>
        </p>
        <p className="flex items-center gap-2 text-ink">
          <Clock size={20} className="shrink-0 text-muted" aria-hidden />
          <span>
            <span className="sr-only">Openingstijden: </span>
            {location.openingHours}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip status={location.status} />
          <CrowdChip crowd={location.crowd} />
        </div>
        <p className="flex items-center gap-2 text-ink">
          <Star size={20} className="shrink-0 fill-warn text-warn" aria-hidden />
          {average === null ? (
            <span className="text-muted">Nog geen beoordelingen</span>
          ) : (
            <span>
              <span className="font-semibold">{formatRating(average)}</span> van 5
              <span className="text-muted">
                {' '}
                ({location.reviews.length} {location.reviews.length === 1 ? 'review' : 'reviews'})
              </span>
            </span>
          )}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {canDeposit ? (
          <Button variant="accent" size="lg" fullWidth to={connectPath(location.id)}>
            Hier inleveren
          </Button>
        ) : (
          <>
            <Button variant="accent" size="lg" fullWidth disabled aria-describedby={reasonId}>
              Hier inleveren
            </Button>
            <p id={reasonId} className={cn('text-small', location.status === 'full' ? 'text-warn-700' : 'text-danger-700')}>
              {BLOCKED_REASON[location.status as Exclude<MachineStatus, 'working'>]}
            </p>
            {nearestWorking && (
              <div className="flex items-center justify-between gap-3 rounded-card bg-bg p-3">
                <p className="min-w-0 text-small">
                  <span className="text-muted">Dichtstbijzijnde werkende automaat</span>
                  <br />
                  <span className="font-semibold text-ink">{nearestWorking.l.name}</span>
                  <span className="text-muted"> &middot; {formatDistance(nearestWorking.km)}</span>
                </p>
                <Button variant="secondary" onClick={() => onSelectLocation(nearestWorking.l.id)} className="shrink-0">
                  Bekijk
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <section aria-labelledby="reviews-title" className="flex flex-col gap-3">
        <h3 id="reviews-title" className="text-[16px]">
          Reviews van deze automaat
        </h3>
        {location.reviews.length === 0 ? (
          <p className="text-muted">Nog geen reviews. Schrijf de eerste.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {location.reviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </ul>
        )}
      </section>

      <ReviewForm locationId={location.id} />
    </div>
  );
}

function ReviewItem({ review }: { review: Review }) {
  return (
    <li className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold text-ink">{review.author}</span>
        <span className="text-small text-muted">{formatDate(review.date)}</span>
      </div>
      <p className="flex items-center gap-1 text-small text-muted">
        <span className="flex" aria-hidden>
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} size={16} className={n <= review.rating ? 'fill-warn text-warn' : 'text-line'} />
          ))}
        </span>
        <span className="sr-only">{review.rating} van 5 sterren</span>
      </p>
      <p className="text-ink">{review.text}</p>
    </li>
  );
}

const NAME_MAX = 40;
const TEXT_MIN = 5;
const TEXT_MAX = 280;

interface FormErrors {
  name?: string;
  rating?: string;
  text?: string;
}

function ReviewForm({ locationId }: { locationId: string }) {
  const addReview = useAppStore((s) => s.addReview);
  const toast = useToast();
  const uid = useId();
  const [name, setName] = useState<string>(INITIAL_USER.name);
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
    const trimmedName = name.trim();
    const trimmedText = text.trim();
    const next: FormErrors = {};
    if (!trimmedName) next.name = 'Vul je naam in.';
    if (rating === 0) next.rating = 'Kies een aantal sterren.';
    if (trimmedText.length < TEXT_MIN) next.text = `Schrijf minimaal ${TEXT_MIN} tekens.`;
    setErrors(next);
    if (next.name || next.rating || next.text) {
      if (next.name) document.getElementById(nameId)?.focus();
      else if (next.rating) document.getElementById(`${ratingId}-1`)?.focus();
      else document.getElementById(textId)?.focus();
      return;
    }
    if (rating === 0) return;
    addReview(locationId, { author: trimmedName, rating, text: trimmedText });
    toast('Bedankt, je review staat erbij.', { tone: 'success' });
    setText('');
    setRating(0);
  };

  const fieldClass = (invalid: boolean) =>
    cn(
      'w-full rounded-button border bg-surface px-3 py-2 min-h-11',
      invalid ? 'border-danger' : 'border-line',
    );

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby={`${uid}-title`} className="flex flex-col gap-4 border-t border-line pt-5">
      <h3 id={`${uid}-title`} className="text-[16px]">
        Schrijf een review
      </h3>

      <div className="flex flex-col gap-1">
        <label htmlFor={nameId} className="font-semibold text-ink">
          Naam
        </label>
        <input
          id={nameId}
          type="text"
          autoComplete="given-name"
          maxLength={NAME_MAX}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (e.target.value.trim()) clearError('name');
          }}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? `${nameId}-error` : undefined}
          className={fieldClass(!!errors.name)}
        />
        {errors.name && (
          <p id={`${nameId}-error`} role="alert" className="text-small text-danger-700">
            {errors.name}
          </p>
        )}
      </div>

      <fieldset
        className="flex flex-col gap-1"
        aria-describedby={errors.rating ? `${ratingId}-error` : undefined}
      >
        <legend className="mb-1 font-semibold text-ink">Beoordeling</legend>
        <div className="flex gap-1">
          {([1, 2, 3, 4, 5] as const).map((n) => (
            <label
              key={n}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-600"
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
          <p id={`${ratingId}-error`} role="alert" className="text-small text-danger-700">
            {errors.rating}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-1">
        <label htmlFor={textId} className="font-semibold text-ink">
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
          className={cn(fieldClass(!!errors.text), 'resize-y')}
        />
        <div className="flex justify-between gap-3">
          {errors.text ? (
            <p id={`${textId}-error`} role="alert" className="text-small text-danger-700">
              {errors.text}
            </p>
          ) : (
            <span />
          )}
          <span id={`${textId}-count`} className="text-small text-muted tabular-nums">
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
