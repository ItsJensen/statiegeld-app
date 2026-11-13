import { Check } from 'lucide-react';
import { Button, Chip, Group, ListRow, useToast } from '../../components/ui';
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
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {reward.title}
                  {reward.sponsored && <Chip tone="neutral">Gesponsord</Chip>}
                </span>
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
                    <Button
                      variant="surface"
                      size="sm"
                      disabled={!canRedeem}
                      aria-describedby={canRedeem ? undefined : hintId}
                      onClick={() => handleRedeem(reward)}
                    >
                      Inwisselen
                    </Button>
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
