import { Segmented } from '@/components/ui/segmented';
import { COST_BASIS_OPTIONS, Copy } from '@/constants/copy';
import type { CostBasis } from '@/lib/types';

type CostBasisPickerProps = {
  value: CostBasis;
  onChange: (value: CostBasis) => void;
};

export function CostBasisPicker({ value, onChange }: CostBasisPickerProps) {
  return (
    <Segmented
      label={Copy.costBasisLabel}
      options={COST_BASIS_OPTIONS}
      value={value}
      onChange={onChange}
      hint={Copy.costBasisHint}
    />
  );
}
