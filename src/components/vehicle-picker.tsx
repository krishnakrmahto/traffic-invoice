import { Segmented } from '@/components/ui/segmented';
import { VEHICLE_DEFAULTS } from '@/constants/copy';
import type { Vehicle } from '@/lib/types';

const VEHICLES = (['two_wheeler', 'car', 'auto_cab'] as const satisfies readonly Vehicle[]).map((id) => ({
  id,
  label: VEHICLE_DEFAULTS[id].label,
}));

type VehiclePickerProps = {
  value: Vehicle;
  onChange: (value: Vehicle) => void;
};

export function VehiclePicker({ value, onChange }: VehiclePickerProps) {
  return <Segmented label="Vehicle" options={VEHICLES} value={value} onChange={onChange} />;
}
