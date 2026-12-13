import { Check, Store, Truck } from 'lucide-react';
import { useId, useState } from 'react';
import { Button, Chip, Group, ListRow, Sheet, useToast } from '../../components/ui';
import { DELIVERY_LABELS, rewards } from '../../data/rewards';
import { cn } from '../../lib/cn';
import { useAppStore } from '../../store/useAppStore';
import type { DeliveryOption, Reward } from '../../types';

interface RewardListProps {
  /** 'store': tegoedbonnen voor in de winkel. 'shop': producten om te laten bezorgen of af te halen. */
  mode: 'store' | 'shop';
}

const INTRO = {
  store:
    'Wissel je punten in voor een tegoedbon. Je krijgt een code die je aan de kassa van een deelnemende winkel laat zien.',
  shop: 'Bestel een product met je punten. Je kiest of je het thuis laat bezorgen of afhaalt bij een deelnemende supermarkt.',
} as const;

/** Sheet waarin je bij een shopproduct kiest tussen bezorgen en afhalen. */
function OrderSheet({ reward, onClose }: { reward: Reward; onClose: () => void }) {
  const redeemReward = useAppStore((s) => s.redeemReward);
  const toast = useToast();
  const options = reward.delivery ?? ['pickup'];
  const [choice, setChoice] = useState<DeliveryOption>(options[0]);
  const groupId = useId();

  const order = () => {
    const result = redeemReward(reward.id, choice);
    if (result.ok) {
      toast(
        choice === 'send'
          ? `${reward.title} is besteld en wordt bezorgd.`
          : `${reward.title} is besteld. Je krijgt een bericht als je hem kunt afhalen.`,
      );
      onClose();
    } else {
      toast(result.error ?? 'Bestellen is niet gelukt.', { tone: 'error' });
    }
  };

  return (
    <Sheet open onClose={onClose} title={reward.title}>
      <div className="flex flex-col gap-5">
        <p className="text-[15px] text-muted">
          {reward.description} Kost <strong className="font-semibold text-ink">{reward.costPoints} punten</strong>.
        </p>
        <fieldset className="flex flex-col gap-2">
          <legend id={groupId} className="mb-2 text-[15px] font-semibold text-ink">
            Hoe wil je het ontvangen?
          </legend>
          {options.map((option) => (
            <label
              key={option}
              className={cn(
                'flex min-h-13 cursor-pointer items-center gap-3 rounded-field bg-fill px-4 ring-2 transition-shadow duration-150',
                choice === option ? 'ring-accent-700' : 'ring-transparent',
              )}
            >
              <input
                type="radio"
                name={groupId}
                value={option}
                checked={choice === option}
                onChange={() => setChoice(option)}
                className="size-5 accent-[var(--color-accent-700)]"
              />
              {option === 'send' ? <Truck size={20} aria-hidden /> : <Store size={20} aria-hidden />}
              <span className="text-[17px] text-ink">{DELIVERY_LABELS[option]}</span>
            </label>
          ))}
        </fieldset>
        <Button variant="accent" size="lg" fullWidth onClick={order}>
          Bestellen voor {reward.costPoints} punten
        </Button>
      </div>
    </Sheet>
  );
}

export function RewardList({ mode }: RewardListProps) {
  const points = useAppStore((s) => s.points);
  const redemptions = useAppStore((s) => s.redemptions);
  const redeemReward = useAppStore((s) => s.redeemReward);
  const toast = useToast();
  const [ordering, setOrdering] = useState<Reward | null>(null);

  const items = rewards.filter((reward) => reward.kind === mode);

  function handleRedeem(reward: Reward) {
    if (reward.kind === 'shop') {
      setOrdering(reward);
      return;
    }
    const result = redeemReward(reward.id);
    if (result.ok) {
      toast(`${reward.title} is ingewisseld. Laat je code zien aan de kassa.`);
    } else {
      toast(result.error ?? 'Inwisselen is niet gelukt.', { tone: 'error' });
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[15px] text-muted">{INTRO[mode]}</p>
      <Group as="ul" padded={false}>
        {items.map((reward) => {
          const redemption = redemptions[reward.id];
          const missing = Math.max(0, reward.costPoints - points);
          const canRedeem = !redemption && missing === 0;
          const hintId = `${mode}-${reward.id}-hint`;

          return (
            <ListRow
              key={reward.id}
              as="li"
              title={
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {reward.title}
                  {reward.sponsored && <Chip tone="neutral">Partner</Chip>}
                </span>
              }
              subtitle={
                <>
                  <span className="block">{reward.description}</span>
                  <span className="block font-semibold text-ink tabular-nums">{reward.costPoints} punten</span>
                  {redemption && mode === 'store' && (
                    <span className="mt-1 block text-ink">
                      Code: <strong className="font-semibold tracking-wide tabular-nums">{redemption.code}</strong>
                    </span>
                  )}
                  {redemption?.delivery && (
                    <span className="mt-1 block text-ink">{DELIVERY_LABELS[redemption.delivery]}</span>
                  )}
                </>
              }
            >
              {redemption ? (
                <Chip tone="ok" icon={<Check size={16} aria-hidden="true" />}>
                  {mode === 'shop' ? 'Besteld' : 'Ingewisseld'}
                </Chip>
              ) : (
                <div className="flex flex-col items-end gap-1 text-right">
                  <Button
                    variant="surface"
                    size="sm"
                    disabled={!canRedeem}
                    aria-describedby={canRedeem ? undefined : hintId}
                    onClick={() => handleRedeem(reward)}
                  >
                    {mode === 'shop' ? 'Bestellen' : 'Inwisselen'}
                  </Button>
                  {!canRedeem && (
                    <p id={hintId} className="text-[15px] text-muted">
                      Nog {missing} punten nodig
                    </p>
                  )}
                </div>
              )}
            </ListRow>
          );
        })}
      </Group>
      {ordering && <OrderSheet reward={ordering} onClose={() => setOrdering(null)} />}
    </div>
  );
}
