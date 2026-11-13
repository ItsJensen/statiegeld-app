import { CircleCheck, CircleX, TriangleAlert, Users } from 'lucide-react';
import { crowdLabel, statusLabel } from '../../lib/format';
import type { Crowd, MachineStatus } from '../../types';
import { Chip, type ChipTone } from './Chip';

const statusTone: Record<MachineStatus, ChipTone> = {
  working: 'ok',
  defect: 'danger',
  full: 'warn',
};

const crowdTone: Record<Crowd, ChipTone> = {
  quiet: 'ok',
  normal: 'neutral',
  busy: 'warn',
};

/** Status van een automaat: kleur, icoon én tekst (Werkt / Defect / Vol). */
export function StatusChip({ status, className }: { status: MachineStatus; className?: string }) {
  const Icon = status === 'working' ? CircleCheck : status === 'defect' ? CircleX : TriangleAlert;
  return (
    <Chip tone={statusTone[status]} icon={<Icon size={14} aria-hidden />} className={className}>
      {statusLabel(status)}
    </Chip>
  );
}

/** Drukte bij een automaat: kleur, icoon én tekst (Rustig / Normaal / Druk). */
export function CrowdChip({ crowd, className }: { crowd: Crowd; className?: string }) {
  return (
    <Chip tone={crowdTone[crowd]} icon={<Users size={14} aria-hidden />} className={className}>
      {crowdLabel(crowd)}
    </Chip>
  );
}
