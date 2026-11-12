import { Check } from 'lucide-react';
import { Button, Card, Chip, useToast } from '../../components/ui';
import { rewards } from '../../data/rewards';
import { useAppStore } from '../../store/useAppStore';
import type { Reward } from '../../types';

interface RewardListProps {
  /** 'list': niet-gesponsorde beloningen. 'shop': dezelfde data als producten, met maximaal één gesponsorde kaart. */
  mode: 'list' | 'shop';
}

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
      <p className="text-small text-muted">
        {mode === 'list'
          ? 'Wissel je punten in voor een beloning. Elke beloning wissel je één keer in.'
          : 'Bekijk de beloningen als producten en wissel ze in met je punten.'}
      </p>
      <ul className="flex flex-col gap-3">
        {items.map((reward) => {
          const redeemed = redeemedRewardIds.includes(reward.id);
          const missing = Math.max(0, reward.costPoints - points);
          const canRedeem = !redeemed && missing === 0;
          const idBase = `${mode}-${reward.id}`;
          const titleId = `${idBase}-title`;
          const hintId = `${idBase}-hint`;

          return (
            <li key={reward.id}>
              <Card as="article" aria-labelledby={titleId} className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <h2 id={titleId} className="text-base font-bold text-primary">
                    {reward.title}
                  </h2>
                  {reward.sponsored && <Chip tone="neutral">Gesponsord</Chip>}
                </div>
                <p className="text-small text-muted">{reward.description}</p>
                <p className="font-semibold text-ink tabular-nums">{reward.costPoints} punten</p>

                {redeemed ? (
                  <Chip tone="ok" icon={<Check size={16} aria-hidden="true" />}>
                    Ingewisseld
                  </Chip>
                ) : (
                  <div className="flex flex-col gap-1">
                    <Button
                      variant="primary"
                      fullWidth
                      disabled={!canRedeem}
                      aria-describedby={canRedeem ? undefined : hintId}
                      onClick={() => handleRedeem(reward)}
                    >
                      Inwisselen
                    </Button>
                    {!canRedeem && (
                      <p id={hintId} className="text-small text-muted">
                        Nog {missing} punten nodig.
                      </p>
                    )}
                  </div>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
