import { Check } from 'lucide-react';
import { Chip, Group, ListRow, useToast } from '../../components/ui';
import { rewards } from '../../data/rewards';
import { useAppStore } from '../../store/useAppStore';
import type { Reward } from '../../types';

interface RewardListProps {
  /** 'list': niet-gesponsorde beloningen. 'shop': dezelfde data als producten, met maximaal één gesponsorde kaart. */
  mode: 'list' | 'shop';
}

// Compacte secundaire knop. Geen Button-kit: die zet eigen hoogte- en kleurklassen die cn() niet samenvoegt.
const redeemButtonClass =
  'inline-flex min-h-11 items-center justify-center rounded-button bg-fill px-4 text-[15px] font-semibold text-ink transition-[background-color,transform] duration-150 ease-(--ease-soft) hover:bg-fill-2 active:scale-[0.98] active:bg-fill-2 disabled:bg-fill-2 disabled:text-muted disabled:active:scale-100';

export function RewardList({ mode }: RewardListProps) {
  const points = useAppStore((s) => s.points);
  const redeemedRewardIds = useAppStore((s) => s.redeemedRewardIds);
  const redeemReward = useAppStore((s) => s.redeemReward);
  const toast = useToast();

  const regular = rewards.filter((reward) => !reward.sponsored);
  const sponsored = rewards.filter((reward) => reward.sponsored).slice(0, 1);
  const items = mode === 'list' ? regular : [...regular, ...sponsored];

  function handleRedeem(reward: Reward) {
    const result = redeemReward(reward.id);
    if (result.ok) {
      toast(`${reward.title} is ingewisseld.`);
    } else {
      toast(result.error ?? 'Inwisselen is niet gelukt.', { tone: 'error' });
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[15px] text-muted">
        {mode === 'list'
          ? 'Wissel je punten in voor een beloning. Elke beloning wissel je één keer in.'
          : 'Bekijk de beloningen als producten en wissel ze in met je punten.'}
      </p>
      <Group as="ul" padded={false}>
        {items.map((reward) => {
          const redeemed = redeemedRewardIds.includes(reward.id);
          const missing = Math.max(0, reward.costPoints - points);
          const canRedeem = !redeemed && missing === 0;
          const idBase = `${mode}-${reward.id}`;
          const hintId = `${idBase}-hint`;

          return (
            <ListRow
              key={reward.id}
              as="li"
              title={
                <>
                  {reward.title}
                  {reward.sponsored && (
                    <Chip tone="neutral" className="ml-2 align-middle">
                      Gesponsord
                    </Chip>
                  )}
                </>
              }
              subtitle={
                <>
                  <span className="block">{reward.description}</span>
                  <span className="block font-semibold text-ink tabular-nums">
                    {reward.costPoints} punten
                  </span>
                </>
              }
              children={
                redeemed ? (
                  <Chip tone="ok" icon={<Check size={16} aria-hidden="true" />}>
                    Ingewisseld
                  </Chip>
                ) : (
                  <div className="flex flex-col items-end gap-1 text-right">
                    <button
                      type="button"
                      disabled={!canRedeem}
                      aria-describedby={canRedeem ? undefined : hintId}
                      onClick={() => handleRedeem(reward)}
                      className={redeemButtonClass}
                    >
                      Inwisselen
                    </button>
                    {!canRedeem && (
                      <p id={hintId} className="text-[15px] text-muted">
                        Nog {missing} punten nodig
                      </p>
                    )}
                  </div>
                )
              }
            />
          );
        })}
      </Group>
    </div>
  );
}
